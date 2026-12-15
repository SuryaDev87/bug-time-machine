# Ingestion API

The ingestion API receives failed-request events from the Express SDK, checks them against the shared `ErrorEvent` contract, and stores them for the dashboard and CLI.

## What is here right now

- `src/app.ts` – Express app with `/health`, `POST /events`, `GET /events` and `GET /events/:id`. It validates the event shape and rejects duplicates with HTTP 409.
- `src/index.ts` – Starts the app on `API_PORT` (default `4001`).
- `test/api.test.ts` – Tests for valid events, duplicates, malformed payloads, 404 and health.

Events are kept in memory on purpose for now. They are lost when the process stops. Replacing this with DynamoDB/S3 is still planned (see the root roadmap).

## How to start it

From the repository root:

```bash
npm install
npm run dev:api
```

The API listens on `http://localhost:4001`. Change the port with `API_PORT=4002 npm run dev:api`.

## How to test it

```bash
npm test --workspace=apps/api
npm run build --workspace=apps/api
```
