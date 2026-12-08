import assert from "node:assert/strict";
import { test } from "node:test";
import { RELOAD_MESSAGE, friendlyAuthError, isUnverified } from "./auth-errors.ts";

test("raw 403 / Forbidden / origin errors become 'Please reload and try again'", () => {
  assert.equal(friendlyAuthError({ status: 403, message: "Forbidden" }, "x"), RELOAD_MESSAGE);
  assert.equal(friendlyAuthError({ status: 403, message: "Invalid origin" }, "x"), RELOAD_MESSAGE);
  assert.equal(friendlyAuthError({ message: "Request failed with status 403" }, "x"), RELOAD_MESSAGE);
  assert.equal(friendlyAuthError({ message: "CSRF token mismatch" }, "x"), RELOAD_MESSAGE);
});

test("rate limits get a wait message; bare codes and empty messages fall back", () => {
  assert.match(friendlyAuthError({ status: 429, message: "Too many requests" }, "x"), /wait a minute/);
  assert.equal(friendlyAuthError({ status: 500, message: "INTERNAL_SERVER_ERROR" }, "Sign up failed."), "Sign up failed.");
  assert.equal(friendlyAuthError({ status: 400 }, "Sign up failed."), "Sign up failed.");
  assert.equal(friendlyAuthError(null, "Sign up failed."), "Sign up failed.");
});

test("ordinary validation messages pass through; unverified is detected by code, not status", () => {
  assert.equal(friendlyAuthError({ status: 422, message: "User already exists" }, "x"), "User already exists");
  assert.equal(isUnverified({ status: 403, code: "EMAIL_NOT_VERIFIED" }), true);
  assert.equal(isUnverified({ status: 403, message: "Invalid origin" }), false);
});
