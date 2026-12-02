import type { ClientOptions, DebugImage, Event, EventItem, Exception, StackFrame, Transport } from "@sentry/core";
import { redactSentryMessage } from "./sentryRedaction";

export type SentryEnvironment = "preview" | "production";
type SentryRuntime = "browser" | "nodejs";

const CLIENT_CHUNK =
  /^(?:app:\/\/|https?:\/\/[^/?#]+)?\/_next\/(static\/(?:immutable\/)?chunks\/(?:(?!\.{1,2}\/)[\w.()[\]@~-]+\/)*[\w.()[\]@~-]+\.js)(?:[?#].*)?$/;
const SERVER_CHUNK =
  /^(?:(?:file:\/\/)?app:\/\/\/_next\/|(?:file:\/\/)?\/(?:[^?#]*\/)?\.next\/|\.next\/)(server\/(?:[\w.-]+\.[cm]?js|(?:app|chunks)\/(?:(?!\.{1,2}\/)[\w.()[\]@~-]+\/)*[\w.()[\]@~-]+\.[cm]?js))(?:[?#].*)?$/;
const NEXT_DIST_FILE =
  /^(?:app:\/\/\/|(?:file:\/\/)?\/(?:[^?#]*\/)?)?(node_modules\/next\/dist\/(?:(?!\.{1,2}\/)[\w.-]+\/)*[\w.-]+\.[cm]?js)(?:[?#].*)?$/;
const DEBUG_ID = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
const EVENT_ID = /^[a-f\d]{32}$/i;
const RELEASE = /^[a-f\d]{40}$/;
const EXCEPTION_TYPES = [
  "Error", "AggregateError", "EvalError", "RangeError", "ReferenceError", "SyntaxError", "TypeError", "URIError",
  "DOMException", "ErrorEvent", "AbortError", "DataCloneError", "InvalidStateError", "NetworkError", "NotAllowedError",
  "NotFoundError", "NotSupportedError", "OperationError", "QuotaExceededError", "SecurityError", "TimeoutError",
  "UnhandledRejection", "UnknownError",
];
const CAPTURE_MECHANISMS = [
  "internal",
  "auto.browser.global_handlers.onerror",
  "auto.browser.global_handlers.onunhandledrejection",
  "auto.function.nextjs.on_request_error",
  "auto.function.nextjs.proxy",
];

export const errorMonitoringOptions = {
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
    stackFrameVariables: false,
    frameContextLines: 0,
  },
  enhanceFetchErrorMessages: false,
  sendClientReports: false,
  tracesSampleRate: undefined,
  tracesSampler: undefined,
  tracePropagationTargets: [],
  beforeSendLog: () => null,
  beforeSendMetric: () => null,
} satisfies Partial<ClientOptions>;

export function isSentryEnvironment(value: string | undefined): value is SentryEnvironment {
  return value === "preview" || value === "production";
}

export function requirePublicSentryDsn(value: string): string {
  if (!/^https:\/\/[a-f\d]{32}@o\d+\.ingest\.de\.sentry\.io\/\d+$/.test(value)) {
    throw new Error("NEXT_PUBLIC_SENTRY_DSN must be an EU Sentry public client key.");
  }
  return value;
}

function getCodeFile(value: string | undefined, runtime: SentryRuntime): string | undefined {
  if (typeof value !== "string") return undefined;

  const chunk = value.match(runtime === "browser" ? CLIENT_CHUNK : SERVER_CHUNK)?.[1];
  if (chunk) return `app:///_next/${chunk}`;

  const nextDistFile = runtime === "nodejs" && value.match(NEXT_DIST_FILE)?.[1];
  return nextDistFile ? `app:///${nextDistFile}` : undefined;
}

function sanitizeException(exception: Exception, runtime: SentryRuntime, eventMessage: string | undefined): Exception {
  const frames: StackFrame[] = (exception.stacktrace?.frames ?? []).flatMap((frame) => {
    const filename = getCodeFile(frame.abs_path, runtime) ?? getCodeFile(frame.filename, runtime);
    return filename ? [{
      filename,
      lineno: Number.isInteger(frame.lineno) ? frame.lineno : undefined,
      colno: Number.isInteger(frame.colno) ? frame.colno : undefined,
      in_app: typeof frame.in_app === "boolean" ? frame.in_app : undefined,
    }] : [];
  });
  const message = [exception.value, eventMessage].find((value) =>
    typeof value === "string" && value.trim()
  ) ?? "No error message";
  const mechanism = exception.mechanism;

  return {
    type: exception.type && EXCEPTION_TYPES.includes(exception.type) ? exception.type : "Error",
    value: redactSentryMessage(message),
    mechanism: {
      type: mechanism && CAPTURE_MECHANISMS.includes(mechanism.type) ? mechanism.type : "generic",
      handled: typeof mechanism?.handled === "boolean" ? mechanism.handled : undefined,
      synthetic: typeof mechanism?.synthetic === "boolean" ? mechanism.synthetic : undefined,
    },
    stacktrace: frames.length ? { frames } : undefined,
  };
}

function sanitizeEvent(event: Event, environment: SentryEnvironment, runtime: SentryRuntime): Event | null {
  const exceptions = event.exception?.values;
  if (!exceptions?.length || (event.level && event.level !== "error" && event.level !== "fatal")) return null;

  const values = exceptions.map((exception, index) =>
    sanitizeException(exception, runtime, index === exceptions.length - 1 ? event.message : undefined)
  );
  const hasRetainedFrames = values.some((exception) => exception.stacktrace);
  const hasReceivedFrames = exceptions.some((exception) => exception.stacktrace?.frames?.length);
  const stackState = hasRetainedFrames ? "retained" : hasReceivedFrames ? "filtered" : "stackless";

  const images: DebugImage[] = (event.debug_meta?.images ?? []).flatMap((image) => {
    const codeFile = getCodeFile(image.code_file, runtime);
    return image.type === "sourcemap" && codeFile && typeof image.debug_id === "string" && DEBUG_ID.test(image.debug_id)
      ? [{ type: "sourcemap", code_file: codeFile, debug_id: image.debug_id }]
      : [];
  });

  return {
    event_id: event.event_id,
    timestamp: Number.isFinite(event.timestamp) ? event.timestamp : undefined,
    platform: "javascript",
    level: "error",
    environment,
    release: typeof event.release === "string" && RELEASE.test(event.release) ? event.release : undefined,
    tags: { runtime, stack_state: stackState },
    exception: { values },
    debug_meta: images.length ? { images } : undefined,
  };
}

// The transport also receives attachments and telemetry that bypass the error callback.
export function restrictSentryTransport(transport: Transport, environment: SentryEnvironment, runtime: SentryRuntime): Transport {
  return {
    flush: (timeout) => transport.flush(timeout),
    send: ([, items]) => {
      const error = items.find((item): item is EventItem => item[0].type === "event");
      const event = error && sanitizeEvent(error[1], environment, runtime);
      if (typeof event?.event_id !== "string" || !EVENT_ID.test(event.event_id)) return Promise.resolve({});

      const headers = { event_id: event.event_id, sent_at: new Date().toISOString() };
      return transport.send([headers, [[{ type: "event" }, event]]]);
    },
  };
}
