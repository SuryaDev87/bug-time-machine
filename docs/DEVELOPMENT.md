
# Development Guide

## 1. Prerequisites

Install:

- Node.js 20 or newer.
- npm.
- Git.
- Visual Studio Code (recommended).

## 2. Clone the Repository

```bash
git clone https://github.com/SuryaDev87/bug-time-machine.git
cd bug-time-machine
```

## 3. Install Dependencies

From the repository root:

```bash
npm install
```

The project uses npm workspaces.

## 4. Run Services

Start all services with one command:

```bash
npm start
```

This runs the ingestion API (`http://localhost:4001`), the demo API (`http://localhost:4000`) and the dashboard (`http://localhost:3000`). The launcher is `scripts/dev.mjs`. Press `Ctrl+C` to stop all of them.

You can also start one service at a time:

```bash
npm run dev:api
npm run dev:demo
npm run dev:dashboard
```

## 5. Test Health Endpoints

```bash
curl http://localhost:4000/health
curl http://localhost:4001/health
```

## 6. Trigger a Demo Failure

Send a POST request to:

`http://localhost:4000/api/payment`

Example:

```json
{
  "amount": 4999,
  "currency": "INR",
  "cardToken": "test_secret_token"
}
```

The endpoint intentionally returns HTTP 500.

## 7. Workspace Commands

| Command | Purpose |
|---|---|
| `npm install` | Install dependencies |
| `npm start` | Start API, demo API and dashboard together |
| `npm run dev:api` | Start ingestion API only |
| `npm run dev:demo` | Start demo application |
| `npm run dev:dashboard` | Start the Next.js dashboard at `http://localhost:3000` |
| `npm run dev:cli -- <command>` | Run the CLI (`list`, `show`, `replay`) |
| `npm run build` | Build configured workspaces |
| `npm test` | Run SDK, API and CLI tests |

## 8. Development Guidelines

- Use TypeScript.
- Follow existing naming conventions.
- Reuse shared contracts.
- Keep commits focused.
- Update documentation when changing behavior.
- Never commit environment files or credentials.

## 9. Troubleshooting

### Port Already in Use

Stop the existing process or configure a different port.

### Workspace Dependency Errors

Run:

```bash
npm install
```

Check workspace dependencies:

```bash
npm ls --depth=0
```

### TypeScript Errors

Run the relevant workspace build and inspect compiler output.

### Empty Event List

Check that the ingestion API is running and that the SDK is configured with the correct ingestion URL.
