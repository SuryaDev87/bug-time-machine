
# Bug Time Machine

**Stop guessing. Rewind. Reproduce. Fix.**

Bug Time Machine is a developer-focused debugging platform that captures failed API requests, preserves sanitized execution context, and helps developers reproduce production failures locally.

## The Problem

Production bugs are difficult to reproduce.

By the time a developer investigates an issue, important debugging context may already be gone:

- What request caused the failure?
- What payload was sent?
- What did the application return?
- Which service and environment were involved?
- Can the same failure be reproduced locally?

Developers often rely on incomplete logs, screenshots, and manual reproduction attempts.

## Our Solution

Bug Time Machine aims to give developers a way to rewind a failed API request.

It captures relevant request and response context, sanitizes sensitive information, stores the resulting error event, and provides tools to inspect and replay the failure.

## Core Features

- Automatic failed API response capture.
- Request and response context collection.
- Sensitive-data redaction.
- Centralized error event ingestion.
- Error inspection dashboard.
- Local API request replay through a CLI.
- Replay comparison and reproduction confidence reporting.

> Features are being implemented incrementally. See the project roadmap for current status.

## How It Works

1. A developer integrates the Express SDK into an application.
2. The SDK detects a failed API response.
3. Relevant request and response information is captured and sanitized.
4. The event is sent to the ingestion API.
5. Events are stored and made available to the dashboard.
6. Developers inspect an error and replay it against a local application.

## Architecture

```text
Developer Application
        |
        v
    Express SDK
        |
        v
   Ingestion API
        |
        v
   Event Storage
        |
        +------------------+
        |                  |
        v                  v
    Dashboard          CLI Replay
```

### Planned Technology Stack

| Component | Technology |
|---|---|
| SDK | Node.js, TypeScript, Express |
| Backend API | Node.js, Express, TypeScript |
| Frontend | Next.js, React, TypeScript |
| CLI | Node.js, TypeScript |
| Shared contracts | TypeScript |
| Database | AWS DynamoDB |
| Object storage | AWS S3 |
| Infrastructure | AWS services |

The AWS architecture is planned. The current prototype uses local in-memory storage.

## Repository Structure

```text
bug-time-machine/
├── apps/
│   ├── api/              # Event ingestion API
│   ├── dashboard/        # Developer dashboard
│   ├── cli/              # Local replay CLI
│   └── demo-api/         # Example failing API
│
├── packages/
│   ├── contracts/        # Shared event interfaces
│   └── express-sdk/      # Express capture SDK
│
├── infrastructure/       # Cloud infrastructure
├── docs/                 # Project documentation
│
├── AGENTS.md
├── SECURITY.md
├── CONTRIBUTING.md
├── README.md
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/SuryaDev87/bug-time-machine.git
cd bug-time-machine
```

### Quick Start

Install dependencies and start everything with one command:

```bash
npm install
npm start
```

Then open `http://localhost:3000` in your browser.

`npm start` runs three services and prints their addresses:

- Dashboard: `http://localhost:3000`
- Demo API: `http://localhost:4000`
- Ingestion API: `http://localhost:4001`

Press `Ctrl+C` to stop all of them.

### Trigger a Demo Failure

The demo API has one endpoint that fails on purpose. Send a POST request:

```bash
curl -X POST http://localhost:4000/api/payment \
  -H "Content-Type: application/json" \
  -d '{"amount":4999,"currency":"INR","cardToken":"test_secret_token"}'
```

The response is HTTP 500. The SDK hides `cardToken` and saves the event. Refresh the dashboard to see it.

The demo API also works from any REST client or a browser extension. The endpoint is `POST http://localhost:4000/api/payment` with the JSON body above.

### Replay an Event

The easy way: open an event in the dashboard and press **Replay now**. The dashboard sends the request again to a local server (default `http://localhost:4000`) and shows the verdict: `REPRODUCED`, `PARTIAL`, or `NOT-REPRODUCED`.

The dashboard only replays to localhost. For more control, use the CLI:

```bash
npm run dev:cli -- list
npm run dev:cli -- show <errorId>
npm run dev:cli -- replay <errorId> --target http://localhost:4000
```

Non-localhost CLI targets need `--allow-external` and an interactive confirmation. See `apps/cli/README.md` for details.

### Run Services Separately (optional)

You can still start each part on its own in different terminals:

```bash
npm run dev:api
npm run dev:demo
npm run dev:dashboard
```

Health checks: `http://localhost:4000/health` and `http://localhost:4001/health`.

### Run Tests

```bash
npm test
```

## Development Status

| Component | Status |
|---|---|
| Monorepo workspace | Implemented |
| Shared event contract | Implemented |
| Demo payment API | Working |
| Express capture SDK | Working |
| Sensitive-data redaction | Working (initial rules) |
| Local ingestion API | Working (in-memory storage) |
| SDK-to-ingestion integration | Working and tested |
| Next.js dashboard | Working (list, filters, detail page, one-click replay) |
| CLI replay | Working (list, show, replay, comparison) |
| Automated tests | Working (SDK, API, replay, CLI) |
| AWS DynamoDB integration | Planned |
| AWS S3 integration | Planned |
| AWS infrastructure | Planned |

Per-component notes and start commands are in `apps/api/README.md`, `apps/dashboard/README.md`, `apps/cli/README.md`, `packages/express-sdk/README.md` and `packages/replay/README.md`.

## Security

Security is a core design requirement.

- Sensitive request fields must be redacted.
- Authorization headers and cookies must not be collected.
- Captured payloads must be treated as untrusted data.
- Replay should default to explicitly allowed local targets.
- Credentials must never be committed to Git.

See [SECURITY.md](./SECURITY.md).

## Contributing

Contributions are welcome.

Before making changes, read:

- [AGENTS.md](./AGENTS.md)
- [CONTRIBUTING.md](./CONTRIBUTING.md)
- [Architecture Documentation](./docs/ARCHITECTURE.md)

Use feature branches and submit pull requests for review.

## Project Vision

Our goal is to make debugging production failures less dependent on guesswork.

Instead of asking developers to reconstruct what happened from incomplete logs, Bug Time Machine aims to preserve the context needed to reproduce and understand failures.

**Stop guessing. Rewind. Reproduce. Fix.**
