import assert from "node:assert/strict";
import test from "node:test";
import { dedupeIntegration } from "@sentry/core";
import { browserErrorIntegrations, isServerComponentError } from "./sentryBrowserError";

const message = "Minified React error #441; visit https://react.dev/errors/441 for the full message";

test("Only drops the generic browser copy of a server component error", () => {
  assert.equal(isServerComponentError(Object.assign(new Error(message), { digest: "12345" })), true);
  assert.equal(isServerComponentError(new Error(message)), false);
  assert.equal(isServerComponentError(Object.assign(new Error(message), { digest: "" })), false);
  assert.equal(isServerComponentError(Object.assign(new Error("Catalog request failed"), { digest: "12345" })), false);
  assert.equal(isServerComponentError(message), false);
  assert.equal(isServerComponentError(Object.assign(new Error(), { message: undefined, digest: "12345" })), false);
  assert.equal(isServerComponentError(Object.assign(new Error(), { message: { detail: "failure" }, digest: "12345" })), false);
});

test("The browser error filter precedes SDK deduplication", () => {
  const dedupe = dedupeIntegration();
  assert.deepEqual(browserErrorIntegrations([dedupe]).map(({ name }) => name), [
    "ServerComponentErrorFilter",
    "Dedupe",
  ]);
});
