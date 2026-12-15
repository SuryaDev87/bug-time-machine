import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import express from "express";
import type { ErrorEvent } from "@bug-time-machine/contracts";
import { bugTimeMachine } from "../src/index.js";

function startServer(handler: http.RequestListener): Promise<{
  server: http.Server;
  url: string;
}> {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as AddressInfo;
      resolve({ server, url: `http://127.0.0.1:${port}` });
    });
  });
}

function waitFor<T>(
  check: () => T | undefined,
  timeoutMs = 2000,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const timer = setInterval(() => {
      const value = check();
      if (value !== undefined) {
        clearInterval(timer);
        resolve(value);
      } else if (Date.now() - start > timeoutMs) {
        clearInterval(timer);
        reject(new Error("Timed out waiting for condition"));
      }
    }, 20);
  });
}

async function setup(ingestionUrl?: string) {
  const received: ErrorEvent[] = [];
  const ingestion = await startServer((req, res) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      received.push(JSON.parse(raw) as ErrorEvent);
      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ success: true }));
    });
  });

  const app = express();
  app.use(express.json());
  app.use(
    bugTimeMachine({
      service: "test-service",
      environment: "test",
      ingestionUrl: ingestionUrl ?? ingestion.url,
    }),
  );

  app.get("/ok", (_req, res) => {
    res.json({ success: true });
  });

  app.post("/api/fail", (_req, res) => {
    res.status(500).json({
      success: false,
      message: "Test failure",
      detail: { cardNumber: "4111111111111111" },
    });
  });

  const appServer = await startServer(app);

  return {
    received,
    appUrl: appServer.url,
    ingestionUrl: ingestion.url,
    close: () => {
      appServer.server.close();
      ingestion.server.close();
    },
  };
}

test("captures a failed request, redacts secrets and sends it to ingestion", async () => {
  const ctx = await setup();

  try {
    const response = await fetch(
      `${ctx.appUrl}/api/fail?token=secret-query&page=2`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer super-secret",
          Cookie: "session=abc123",
          "X-Request-Id": "req-1",
        },
        body: JSON.stringify({
          amount: 4999,
          password: "hunter2",
          cardToken: "test_secret_token",
        }),
      },
    );

    assert.equal(response.status, 500);

    const event = await waitFor(() => ctx.received[0]);

    assert.equal(event.service, "test-service");
    assert.equal(event.environment, "test");
    assert.equal(event.request.method, "POST");
    assert.equal(event.request.url, "/api/fail");
    assert.equal(event.request.headers.authorization, undefined);
    assert.equal(event.request.headers.cookie, undefined);
    assert.equal(event.request.headers["x-request-id"], "req-1");

    const query = event.request.query as Record<string, unknown>;
    assert.equal(query.page, "2");
    assert.equal(query.token, "[REDACTED]");

    const body = event.request.body as Record<string, unknown>;
    assert.equal(body.amount, 4999);
    assert.equal(body.password, "[REDACTED]");
    assert.equal(body.cardToken, "[REDACTED]");

    assert.equal(event.response.statusCode, 500);
    assert.deepEqual(event.response.body, {
      success: false,
      message: "Test failure",
      detail: { cardNumber: "[REDACTED]" },
    });

    assert.equal(event.error.message, "Test failure");
    assert.ok(!Number.isNaN(Date.parse(event.timestamp)));
    assert.ok(event.errorId.length > 0);
  } finally {
    ctx.close();
  }
});

test("does not capture successful responses", async () => {
  const ctx = await setup();

  try {
    const response = await fetch(`${ctx.appUrl}/ok`);
    assert.equal(response.status, 200);

    await new Promise((resolve) => setTimeout(resolve, 150));
    assert.equal(ctx.received.length, 0);
  } finally {
    ctx.close();
  }
});

test("does not crash the host app when ingestion is unreachable", async () => {
  const ctx = await setup("http://127.0.0.1:1");

  try {
    const response = await fetch(`${ctx.appUrl}/api/fail`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });

    assert.equal(response.status, 500);
    const payload = (await response.json()) as { message: string };
    assert.equal(payload.message, "Test failure");
  } finally {
    ctx.close();
  }
});
