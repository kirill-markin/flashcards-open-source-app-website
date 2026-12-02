import type { Integration } from "@sentry/core";

export type StartupError = ErrorEvent | PromiseRejectionEvent;

// React's production RSC decoder replaces a server exception with error #441 and its digest.
export function isServerComponentError(error: unknown): boolean {
  return error instanceof Error
    && typeof error.message === "string"
    && error.message.startsWith("Minified React error #441;")
    && "digest" in error
    && typeof error.digest === "string"
    && error.digest.length > 0;
}

export function browserErrorIntegrations(defaults: Integration[]): Integration[] {
  return [
    {
      name: "ServerComponentErrorFilter",
      processEvent: (event, hint) => isServerComponentError(hint.originalException) ? null : event,
    },
    ...defaults.filter(({ name }) =>
      ["EventFilters", "GlobalHandlers", "Dedupe", "NextjsClientStackFrameNormalization"].includes(name)
    ),
  ];
}
