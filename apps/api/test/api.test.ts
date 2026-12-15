import test from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type { ErrorEvent } from "@bug-time-machine/contracts";
import { createApp } from "../src/app.js";

async function startApp() {
  const app = createApp();
  const server = await new Promise<import("node:http").Server>((resolve) => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });
  const { port } = server.address() as AddressInfo;

  return {
    url: `http://127.0.0.1:${port}`,
    close: () => server.close(),
  };
}

function validEvent(overrides: Partial<ErrorEvent> = {}): ErrorEvent {
  return {
    errorId: "event-1",
    timestamp: "2026-01-01T00:00:00.000Z",
    service: "demo-payment-api",
    environment: "development",
    request: {
      method: "POST",
      url: "/api/payment",
      headers: { "content-type": "application/json" },
      query: {},
      body: { amount: 4999, cardToken: "[REDACTED]" },
    },
    response: {
      statusCode: 500,
      body: { success: false, message: "Payment gateway unavailable" },
    },
    error: {
      name: "HttpError",
      message: "Payment gateway unavailable",
    },
    ...overrides,
  };
}

async function postEvent(url: string, body: unknown) {
  return fetch(`${url}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

test("health endpoint reports healthy", async () => {
  const ctx = await startApp();
  try {
    const res = await fetch(`${ctx.url}/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      status: "healthy",
      service: "bug-time-machine-ingestion-api",
    });
  } finally {
    ctx.close();
  }
});

test("stores a valid event and retrieves it", async () => {
  const ctx = await startApp();
  try {
    const event = validEvent();
    const post = await postEvent(ctx.url, event);
    assert.equal(post.status, 201);
    assert.deepEqual(await post.json(), {
      success: true,
      message: "Error event stored",
      errorId: "event-1",
    });

    const list = await fetch(`${ctx.url}/events`);
    assert.equal(list.status, 200);
    assert.deepEqual(await list.json(), { count: 1, events: [event] });

    const single = await fetch(`${ctx.url}/events/event-1`);
    assert.equal(single.status, 200);
    assert.deepEqual(await single.json(), event);
  } finally {
    ctx.close();
  }
});

test("rejects a duplicate event identifier", async () => {
  const ctx = await startApp();
  try {
    assert.equal((await postEvent(ctx.url, validEvent())).status, 201);
    const duplicate = await postEvent(ctx.url, validEvent());
    assert.equal(duplicate.status, 409);
    const body = (await duplicate.json()) as { success: boolean };
    assert.equal(body.success, false);
  } finally {
    ctx.close();
  }
});

test("rejects malformed events", async () => {
  const ctx = await startApp();
  try {
    const invalid: unknown[] = [
      {},
      { ...validEvent(), errorId: "" },
      { ...validEvent(), timestamp: "not-a-date" },
      { ...validEvent(), request: undefined },
      { ...validEvent(), response: { statusCode: "500" } },
      { ...validEvent(), error: { name: "HttpError" } },
    ];

    for (const payload of invalid) {
      const res = await postEvent(ctx.url, payload);
      assert.equal(res.status, 400);
    }

    const list = await fetch(`${ctx.url}/events`);
    const data = (await list.json()) as { count: number };
    assert.equal(data.count, 0);
  } finally {
    ctx.close();
  }
});

test("returns 404 for an unknown event", async () => {
  const ctx = await startApp();
  try {
    const res = await fetch(`${ctx.url}/events/does-not-exist`);
    assert.equal(res.status, 404);
  } finally {
    ctx.close();
  }
});
