import test from "node:test";
import assert from "node:assert/strict";
import type { ErrorEvent } from "@bug-time-machine/contracts";
import {
  ReplayTargetError,
  buildReplayRequest,
  compareResponses,
  isLocalHost,
  parseTarget,
} from "../src/replay.js";

function sampleEvent(overrides: Partial<ErrorEvent> = {}): ErrorEvent {
  return {
    errorId: "event-1",
    timestamp: "2026-01-01T00:00:00.000Z",
    service: "demo-payment-api",
    environment: "development",
    request: {
      method: "POST",
      url: "/api/payment",
      headers: {
        "content-type": "application/json",
        "x-request-id": "req-1",
        authorization: "Bearer secret",
        cookie: "session=abc",
      },
      query: { page: "2", token: "[REDACTED]" },
      body: { amount: 4999 },
    },
    response: {
      statusCode: 500,
      body: { success: false, message: "Payment gateway unavailable" },
    },
    error: { name: "HttpError", message: "Payment gateway unavailable" },
    ...overrides,
  };
}

test("parseTarget accepts local targets and blocks dangerous ones", () => {
  assert.equal(parseTarget("http://localhost:4000").hostname, "localhost");
  assert.equal(parseTarget("https://api.example.com").protocol, "https:");

  assert.throws(() => parseTarget("ftp://localhost:4000"), ReplayTargetError);
  assert.throws(() => parseTarget("file:///etc/passwd"), ReplayTargetError);
  assert.throws(() => parseTarget("not a url"), ReplayTargetError);
  assert.throws(
    () => parseTarget("http://user:pass@localhost:4000"),
    ReplayTargetError,
  );
  assert.throws(
    () => parseTarget("http://169.254.169.254/latest/meta-data"),
    ReplayTargetError,
  );
  assert.throws(() => parseTarget("http://0.0.0.0:4000"), ReplayTargetError);
});

test("isLocalHost recognises loopback names", () => {
  assert.equal(isLocalHost("localhost"), true);
  assert.equal(isLocalHost("127.0.0.1"), true);
  assert.equal(isLocalHost("::1"), true);
  assert.equal(isLocalHost("[::1]"), true);
  assert.equal(isLocalHost("example.com"), false);
});

test("buildReplayRequest builds a safe request for the local target", () => {
  const request = buildReplayRequest(
    sampleEvent(),
    parseTarget("http://localhost:4000"),
  );

  assert.equal(request.method, "POST");
  assert.equal(request.url, "http://localhost:4000/api/payment?page=2&token=%5BREDACTED%5D");
  assert.equal(request.headers["content-type"], "application/json");
  assert.equal(request.headers["x-request-id"], "req-1");
  assert.equal(request.headers.authorization, undefined);
  assert.equal(request.headers.cookie, undefined);
  assert.equal(request.body, JSON.stringify({ amount: 4999 }));
});

test("buildReplayRequest keeps a base path and omits body for GET", () => {
  const event = sampleEvent({
    request: {
      method: "GET",
      url: "/api/payment",
      headers: {},
      query: {},
    },
  });

  const request = buildReplayRequest(
    event,
    parseTarget("http://localhost:4000/base"),
  );

  assert.equal(request.method, "GET");
  assert.equal(request.url, "http://localhost:4000/base/api/payment");
  assert.equal(request.body, undefined);
});

test("buildReplayRequest rejects non-standard methods", () => {
  const event = sampleEvent({
    request: {
      method: "CONNECT",
      url: "/x",
      headers: {},
      query: {},
    },
  });

  assert.throws(
    () => buildReplayRequest(event, parseTarget("http://localhost:4000")),
    ReplayTargetError,
  );
});

test("compareResponses reports reproduction verdicts", () => {
  const original = {
    statusCode: 500,
    body: { success: false, message: "Payment gateway unavailable" },
  };

  assert.equal(
    compareResponses(original, {
      statusCode: 500,
      body: '{"message":"Payment gateway unavailable","success":false}',
    }).verdict,
    "reproduced",
  );

  assert.equal(
    compareResponses(original, { statusCode: 500, body: { success: true } })
      .verdict,
    "partial",
  );

  assert.equal(
    compareResponses(original, { statusCode: 200, body: { success: true } })
      .verdict,
    "not-reproduced",
  );
});
