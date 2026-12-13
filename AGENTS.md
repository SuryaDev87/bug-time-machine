
# AGENTS.md

## Project Overview

Bug Time Machine is a developer-focused debugging platform designed to capture failed API requests, preserve sanitized execution context, and help developers reproduce production failures locally.

Core principle:

**Stop guessing. Rewind. Reproduce. Fix.**

The project is maintained as a TypeScript monorepo using npm workspaces.

## Before Making Changes

Before modifying code:

1. Read the root README.md.
2. Read docs/ARCHITECTURE.md when making architectural changes.
3. Read docs/API_CONTRACT.md when changing event structures or API communication.
4. Read SECURITY.md before modifying capture, storage, or replay functionality.
5. Inspect the existing implementation before creating new abstractions.

Do not assume that planned features are already implemented.

## Repository Structure

- apps/api: Event ingestion API.
- apps/dashboard: Next.js developer dashboard.
- apps/cli: Local request replay CLI.
- apps/demo-api: Example Express application.
- packages/contracts: Shared TypeScript interfaces.
- packages/express-sdk: Express error capture SDK.
- infrastructure: Cloud infrastructure definitions.
- docs: Architecture, development, API and team documentation.

## Technology Rules

- Use TypeScript for application and package code.
- Use npm workspaces for dependency management.
- Reuse existing dependencies wherever practical.
- Follow the existing project structure.
- Keep modules small and focused.
- Prefer explicit types over `any`.
- Use async/await for asynchronous operations.
- Keep configuration outside source code where practical.
- Never introduce unnecessary dependencies.

## Shared Contracts

The canonical error event definitions live in:

`packages/contracts/src/index.ts`

Rules:

- Do not duplicate shared interfaces in individual applications.
- Import shared types from `@bug-time-machine/contracts`.
- Coordinate breaking changes with all affected components.
- Update docs/API_CONTRACT.md whenever the event contract changes.

## SDK Rules

The Express SDK is responsible for:

- Detecting eligible failed responses.
- Capturing relevant request and response context.
- Sanitizing sensitive information.
- Producing valid ErrorEvent objects.
- Sending events to the configured ingestion service.

SDK requirements:

- Do not crash the host application when capture fails.
- Do not block the original HTTP response on ingestion.
- Avoid collecting unnecessary request information.
- Apply payload size limits.
- Avoid logging secrets or raw sensitive payloads.
- Keep capture overhead low.

## API Rules

The ingestion API must:

- Validate incoming events.
- Reject malformed payloads.
- Handle duplicate event identifiers.
- Avoid exposing internal errors to clients.
- Apply authentication and authorization before production deployment.
- Support future persistent storage through AWS services.

Do not treat in-memory storage as production persistence.

## Dashboard Rules

- Use actual API data when backend integration is available.
- Avoid hardcoding production-looking metrics.
- Clearly distinguish loading, empty, and error states.
- Keep components reusable.
- Avoid exposing sensitive captured data unnecessarily.

## CLI and Replay Rules

Replay functionality must be designed defensively.

- Default to localhost targets.
- Require explicit approval for external destinations.
- Never automatically replay captured requests against production.
- Block dangerous or unsupported protocols.
- Sanitize and filter headers.
- Treat captured payloads as untrusted input.
- Avoid server-side request forgery vulnerabilities.

## Security Rules

- Never commit API keys, credentials, tokens or private configuration.
- Never disable redaction to make debugging easier.
- Never collect authorization headers or cookies by default.
- Do not execute captured payloads.
- Do not expose sensitive event data in logs.
- Follow the root SECURITY.md policy.

## Git and Collaboration

- Keep `main` stable.
- Work on dedicated feature branches.
- Do not directly overwrite another teammate's work.
- Do not force-push shared branches without coordination.
- Submit pull requests for review.
- Use meaningful commit messages.

Suggested commit prefixes:

- feat: new functionality
- fix: bug fixes
- docs: documentation
- refactor: code restructuring
- test: tests
- chore: tooling and configuration

## Validation Before Completion

Before considering a change complete:

1. Install required dependencies.
2. Run the relevant build.
3. Run relevant tests.
4. Check TypeScript errors.
5. Review security implications.
6. Update documentation if behavior changed.

Never claim a feature is implemented or tested unless it has actually been verified.

## AI Agent Behavior

When working on this repository:

- Explain the intended changes before large architectural modifications.
- Prefer small, reviewable changes.
- Preserve existing working functionality.
- Do not silently replace the architecture.
- Ask before introducing major dependencies or changing shared contracts.
- Report modified files and verification results.
- Identify unfinished work and known limitations honestly.
