import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
  // The Proxy handles its errors in its own Vercel invocation.
  if (process.env.NEXT_RUNTIME !== "nodejs" || context.routeType === "proxy") return;

  const environment = process.env.NIBOMO_SENTRY_ENVIRONMENT;
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!environment || !dsn) return;

  const { captureServerError } = await import("./sentry.server.config");
  await captureServerError(error, "auto.function.nextjs.on_request_error", environment, dsn);
};
