import { isServerComponentError, type StartupError } from "./lib/sentryBrowserError";

const MAX_STARTUP_ERRORS = 10;

function watchFirstError(environment: string, dsn: string): void {
  const pending: StartupError[] = [];
  let loading = false;

  function stopListening(): void {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", enqueue);
  }

  async function loadSentry(): Promise<void> {
    let captureStartupError: (event: StartupError) => Promise<void>;
    try {
      const { initializeSentry } = await import("./lib/sentryBrowser");
      // The SDK installs its global handlers synchronously during init.
      stopListening();
      captureStartupError = initializeSentry(environment, dsn);
    } catch (error) {
      stopListening();
      pending.length = 0;
      console.error("Nibomo browser error monitoring failed to start.", error);
      return;
    }

    for (const event of pending) {
      try {
        await captureStartupError(event);
      } catch (error) {
        console.error("Nibomo browser error monitoring could not report a startup error.", error);
      }
    }
    pending.length = 0;
  }

  function enqueue(event: StartupError): void {
    const exception: unknown = event instanceof ErrorEvent ? event.error : event.reason;
    if (isServerComponentError(exception)) return;

    if (pending.length < MAX_STARTUP_ERRORS) pending.push(event);
    if (loading) return;
    loading = true;
    void loadSentry();
  }

  function onError(event: Event): void {
    if (event instanceof ErrorEvent) enqueue(event);
  }

  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", enqueue);
}

const environment = process.env.NIBOMO_SENTRY_ENVIRONMENT;
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (environment && dsn) {
  watchFirstError(environment, dsn);
}
