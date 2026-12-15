# Replay core

Shared replay logic used by the dashboard and the CLI. Keeping it in one place means both tools apply the same safety rules and the same comparison.

## What is here right now

- `src/index.ts` – Target checks, request rebuild and response comparison.
- `test/replay.test.ts` – Tests for blocked targets, safe request building and verdicts.

Rules it enforces:

- Only `http` and `https` targets are accepted.
- Localhost (`localhost`, `127.0.0.1`, `::1`) is the safe default.
- Metadata and link-local hosts (`169.254.x.x`, `0.0.0.0`) are always blocked.
- `authorization` and `cookie` headers are never sent.
- Only standard HTTP methods are allowed.
- Redirects are not followed.

The dashboard only calls this with localhost targets. The CLI adds the external confirmation flow on top.

## How to test it

```bash
npm test --workspace=packages/replay
npm run build --workspace=packages/replay
```
