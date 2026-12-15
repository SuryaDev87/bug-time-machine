# Bug Time Machine CLI

A small command line tool to inspect captured events and replay a failed request against a local server.

## What is here right now

- `src/index.ts` – The CLI commands (`list`, `show`, `replay`).
- `src/replay.ts` – Rebuilds the HTTP request from an event, checks the target, and compares the replay response with the original failure.
- `test/replay.test.ts` – Tests for target validation, safe request building and comparison verdicts.

Replay is defensive by design:

- Only `http` and `https` targets are accepted.
- Localhost (`localhost`, `127.0.0.1`, `::1`) works without extra flags.
- Any other host needs both `--allow-external` and an interactive `y` confirmation.
- Metadata and link-local hosts (`169.254.x.x`, `0.0.0.0`) are always blocked.
- Captured `authorization` and `cookie` headers are never sent, and only a small header allowlist is reused.
- Redirects are not followed automatically.

## How to start it

From the repository root, start the API and the demo API first:

```bash
npm run dev:api
npm run dev:demo
```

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
npm test --workspace=apps/cli
npm run build --workspace=apps/cli
```
