import type { Event as SentryEvent } from "@sentry/core";
import * as Sentry from "@sentry/nextjs";
import { browserErrorIntegrations, type StartupError } from "./sentryBrowserError";
import { SENTRY_REJECTION_PREFIX } from "./sentryRedaction";
import {
  errorMonitoringOptions,
  isSentryEnvironment,
  requirePublicSentryDsn,
  restrictSentryTransport,
} from "./sentryTransport";

type SentryClient = NonNullable<ReturnType<typeof Sentry.init>>;

export function initializeSentry(environment: string, dsn: string): (event: StartupError) => Promise<void> {
  if (!isSentryEnvironment(environment)) {
    throw new Error("Nibomo browser monitoring requires a Vercel Preview or Production build.");
  }
  const client = Sentry.init({
    ...errorMonitoringOptions,
    dsn: requirePublicSentryDsn(dsn),
    environment,
    profileSessionSampleRate: 0,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    integrations: browserErrorIntegrations,
    transport: (options: Parameters<typeof Sentry.makeFetchTransport>[0]) =>
      restrictSentryTransport(Sentry.makeFetchTransport({
        ...options,
        fetchOptions: { credentials: "omit", referrerPolicy: "no-referrer" },
      }), environment, "browser"),
  });

  if (!client) throw new Error("Sentry did not initialize a browser client.");
  return (event) => captureStartupError(client, event);
}

async function captureStartupError(client: SentryClient, event: StartupError): Promise<void> {
  const isScriptError = event instanceof ErrorEvent;
  const originalException: unknown = isScriptError ? event.error : event.reason;
  const isPrimitive = originalException === null ||
    (typeof originalException !== "object" && typeof originalException !== "function");
  const report: SentryEvent = !isScriptError && isPrimitive
    ? { exception: { values: [{
      type: "UnhandledRejection",
      value: SENTRY_REJECTION_PREFIX + String(originalException),
    }] } }
    : await client.eventFromException(isScriptError ? originalException ?? event.message : originalException);

  const exception = report.exception?.values?.[0];
  if (isScriptError && exception && !exception.stacktrace?.frames?.length && event.filename) {
    exception.stacktrace = { frames: [{
      filename: event.filename, lineno: event.lineno, colno: event.colno, in_app: true,
    }] };
  }

  Sentry.captureEvent({ ...report, level: "error" }, {
    originalException,
    mechanism: {
      type: isScriptError ? "auto.browser.global_handlers.onerror" : "auto.browser.global_handlers.onunhandledrejection",
      handled: false,
    },
  });
}
