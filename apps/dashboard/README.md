# Dashboard

A Next.js dashboard for reading captured error events from the ingestion API.

## What is here right now

- `app/page.tsx` – Event list with service, environment and text filters.
- `app/events/[id]/page.tsx` – Event detail page: summary, request (method, URL, headers, query, body), response, and the replay panel.
- `app/api/replay/route.ts` – Server route behind the **Replay now** button. It only allows localhost targets and uses `@bug-time-machine/replay`.
- `components/ReplayPanel.tsx` – Target input, **Replay now** button and verdict display.
- `components/ThemeToggle.tsx` – Light/dark theme switch in the header. The choice is saved in the browser.
- `app/page.tsx` also has a **How to use this dashboard** panel with the example request and replay steps.
- `app/loading.tsx`, `app/error.tsx`, `app/not-found.tsx` – Loading, API error and missing-event states.
- `components/CopyButton.tsx` – Copies the CLI replay command.
- `lib/api.ts` – Server-side fetch helpers for the ingestion API.

The dashboard shows only real data from the ingestion API. It does not fake metrics. The detail page's **Replay now** button sends the request again to a local server and shows the comparison. External targets are blocked in the dashboard; use the CLI for those.

## How to start it

From the repository root, the simplest way is one command that starts everything:

```bash
npm install
npm start
```

Open `http://localhost:3000`.

To run only the dashboard (with the ingestion API already running):

```bash
npm run dev:api
npm run dev:dashboard
```

By default the dashboard talks to `http://localhost:4001`. To change that, set `NEXT_PUBLIC_API_URL` (or `API_URL`) before starting.

For a production-style run:

```bash
npm run build --workspace=apps/dashboard
npm run start --workspace=apps/dashboard
```
