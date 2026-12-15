# Dashboard

A Next.js dashboard for reading captured error events from the ingestion API.

## What is here right now

- `app/page.tsx` – Event list with service, environment and text filters.
- `app/events/[id]/page.tsx` – Event detail page: summary, request (method, URL, headers, query, body), response, and the CLI replay command to copy.
- `app/loading.tsx`, `app/error.tsx`, `app/not-found.tsx` – Loading, API error and missing-event states.
- `components/CopyButton.tsx` – Copies the replay command.
- `lib/api.ts` – Server-side fetch helpers for the ingestion API.

The dashboard shows only real data from the ingestion API. It does not fake metrics. The replay action on the detail page gives the exact CLI command; the actual replay runs through `apps/cli`.

## How to start it

From the repository root, start the ingestion API first:

```bash
npm install
npm run dev:api
```

Then in another terminal:

```bash
npm run dev:dashboard
```

Open `http://localhost:3000`.

By default the dashboard talks to `http://localhost:4001`. To change that, set `NEXT_PUBLIC_API_URL` (or `API_URL`) before starting.

For a production-style run:

```bash
npm run build --workspace=apps/dashboard
npm run start --workspace=apps/dashboard
```
