import * as Sentry from "@sentry/nextjs";
import {
  errorMonitoringOptions,
  isSentryEnvironment,
  requirePublicSentryDsn,
  restrictSentryTransport,
} from "./lib/sentryTransport";

type ServerErrorMechanism = "auto.function.nextjs.on_request_error" | "auto.function.nextjs.proxy";

export async function captureServerError(
  error: unknown,
  mechanism: ServerErrorMechanism,
  environment: string,
  dsn: string,
): Promise<void> {
  if (!isSentryEnvironment(environment)) {
    throw new Error("Nibomo server monitoring requires a Vercel Preview or Production build.");
  }

  const client = Sentry.getClient() ?? Sentry.init({
    ...errorMonitoringOptions,
    dsn: requirePublicSentryDsn(dsn),
    environment,
    profileSessionSampleRate: 0,
    enableOpenTelemetrySetup: false,
    enableRuntimeChannelInjection: false,
    spotlight: false,
    integrations: (defaults) => defaults.filter(({ name }) =>
      ["EventFilters", "Dedupe", "DistDirRewriteFrames"].includes(name)
    ),
    transport: (options: Parameters<typeof Sentry.makeNodeTransport>[0]) =>
      restrictSentryTransport(Sentry.makeNodeTransport(options), environment, "nodejs"),
  });

  // Next's SDK does not initialize a client during prerendering at build time.
  if (!client) return;

  Sentry.captureException(error, { mechanism: { type: mechanism, handled: false } });
  if (!await client.flush(2000)) {
    console.warn("Nibomo Sentry did not finish flushing server errors within 2 seconds.");
  }
}
