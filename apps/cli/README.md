# Bug Time Machine CLI

A small command line tool to inspect captured events and replay a failed request against a local server.

## What is here right now

- `src/index.ts` – The CLI commands (`list`, `show`, `replay`).

The replay logic (target checks, request rebuild and comparison) lives in `packages/replay`, so the CLI and the dashboard use the same rules. Tests for it are in `packages/replay/test/replay.test.ts`.

The dashboard has a **Replay now** button for localhost targets, so the CLI is optional. Use the CLI for listing, showing full events, scripts, or replaying to other hosts.

Replay is defensive by design:

- Only `http` and `https` targets are accepted.
- Localhost (`localhost`, `127.0.0.1`, `::1`) works without extra flags.
- Any other host needs both `--allow-external` and an interactive `y` confirmation.
- Metadata and link-local hosts (`169.254.x.x`, `0.0.0.0`) are always blocked.
- Captured `authorization` and `cookie` headers are never sent, and only a small header allowlist is reused.
- Redirects are not followed automatically.

## How to start it

From the repository root, start the services first with `npm start` (one command for API, demo API and dashboard).

Then use the CLI:

```bash
# List captured events (optional filters: --service, --environment, --search)
npm run start --workspace=apps/cli -- list

# Show one full event
npm run start --workspace=apps/cli -- show <errorId>

# Replay against a local target and compare responses
npm run start --workspace=apps/cli -- replay <errorId> --target http://localhost:4000
```

You can point at a different ingestion API with `--api <url>` or `BUG_TIME_MACHINE_API_URL`.

## How to test it

```bash
npm run build --workspace=apps/cli
npm test --workspace=packages/replay
```
