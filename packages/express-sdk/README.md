# Express Capture SDK

A small Express middleware that captures failed (`5xx`) responses as `ErrorEvent` objects and sends them to the ingestion API without delaying or crashing the host app.

## What is here right now

- `src/index.ts` – `bugTimeMachine(options)` middleware.
- `test/sdk.test.ts` – Tests for capture, redaction, header allowlisting, ignoring successful responses, and surviving an unreachable ingestion API.

Behaviour:

- Captures only when `res.statusCode >= 500`, after the response has finished.
- Redacts sensitive keys recursively (password, token, secret, authorization, cookie, API key, card number, CVV). Depth is limited to 6 and strings to 2000 characters.
- Sends only the allowlisted headers `content-type`, `user-agent` and `x-request-id`.
- Sends the event with a 3 second timeout and never throws into the host request.

## How to use it

```ts
import express from "express";
import { bugTimeMachine } from "@bug-time-machine/express-sdk";

const app = express();
app.use(express.json());
app.use(
  bugTimeMachine({
    service: "my-api",
    environment: "development",
    ingestionUrl: "http://localhost:4001",
  }),
);
```

`apps/demo-api` is a working example. Start it with `npm run dev:demo` from the repository root.

## How to test it

```bash
npm test --workspace=packages/express-sdk
npm run build --workspace=packages/express-sdk
```
