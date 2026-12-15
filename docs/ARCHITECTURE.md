
# Bug Time Machine - System Architecture

## 1. Overview

Bug Time Machine is a developer-focused debugging platform that captures failed API requests, preserves sanitized execution context, and enables developers to inspect and reproduce failures locally.

The system consists of five primary components:

1. Express Capture SDK
2. Ingestion API
3. Event Storage
4. Developer Dashboard
5. CLI Replay Engine

## 2. High-Level Architecture

```text
             Developer Application
                       |
                       v
                Express SDK
                       |
             Capture and Redaction
                       |
                       v
                Ingestion API
                       |
                Event Validation
                       |
                       v
                 Event Storage
                  /         \
                 v           v
             Dashboard    CLI Replay
                 |           |
                 v           v
             Inspect      Reproduce
```

## 3. Component Responsibilities

### 3.1 Express SDK

Location: `packages/express-sdk`

Responsibilities:

- Integrate with Express applications.
- Detect eligible failed HTTP responses.
- Capture request and response context.
- Redact sensitive fields.
- Generate standardized ErrorEvent objects.
- Send events to the ingestion API asynchronously.

The SDK should minimize overhead and must not crash the host application when capture fails.

### 3.2 Shared Contracts

Location: `packages/contracts`

Defines the shared TypeScript interfaces used throughout the project.

The ErrorEvent interface is the canonical data structure exchanged between components.

Any breaking contract changes must be coordinated with the SDK, API, dashboard and CLI teams.

### 3.3 Ingestion API

Location: `apps/api`

Responsibilities:

- Receive captured events.
- Validate incoming data.
- Reject malformed events.
- Handle duplicate event identifiers.
- Store and retrieve error events.
- Provide data to the dashboard and CLI.

Current implementation uses in-memory storage.

### 3.4 Developer Dashboard

Location: `apps/dashboard`

Planned responsibilities:

- Display captured failures.
- Show error summaries.
- Filter by service, environment and status.
- Display request and response context.
- Provide access to replay functionality.

### 3.5 CLI Replay Engine and Shared Replay Logic

Locations: `apps/cli` and `packages/replay`

Responsibilities:

- Retrieve a captured error event.
- Reconstruct an HTTP request.
- Replay against a local development server.
- Compare original and replay responses.
- Generate a reproduction report.

`packages/replay` holds the target checks, request rebuild and comparison so the CLI and the dashboard replay route use the same rules. Replay is restricted to explicitly allowed destinations. The dashboard only allows localhost; the CLI adds an explicit confirmation flow for external hosts.

## 4. Planned AWS Architecture

The target cloud architecture uses AWS-managed services.

| Service | Responsibility |
|---|---|
| API Gateway | Public ingestion endpoint |
| AWS Lambda | Event processing |
| DynamoDB | Error event metadata |
| S3 | Optional larger payload storage |
| IAM | Access control |
| CloudWatch | Operational monitoring |

The dashboard can be deployed separately.

The infrastructure implementation is planned and must not be confused with the current local prototype.

## 5. Event Lifecycle

1. An application produces a failed response.
2. The SDK detects the eligible response.
3. Sensitive information is redacted.
4. A standardized ErrorEvent is generated.
5. The SDK sends the event to the ingestion API.
6. The ingestion API validates the event.
7. The event is stored.
8. The dashboard retrieves and displays it.
9. The developer can request local replay through the CLI.

## 6. Important Design Decisions

### Shared Contract

All components use `packages/contracts` to avoid inconsistent event structures.

### Separation of Concerns

The SDK captures failures, the API manages events, the dashboard presents information, and the CLI performs replay.

### Asynchronous Capture

Capture and ingestion should not delay the original application response.

### Security by Design

Sensitive information must be redacted before transmission.

### Local Replay

Captured requests are untrusted input. Replay must default to local destinations and require explicit approval for external targets.

## 7. Current vs Planned Architecture

Implemented:

- Express demo API.
- Express capture SDK with request/response redaction and header allowlist.
- Shared event contract.
- Local ingestion API with event validation, duplicate handling and in-memory storage.
- SDK-to-ingestion delivery.
- Next.js dashboard (event list with filters and event detail page).
- CLI replay (list, show, replay against localhost, safe target checks, replay comparison).
- Automated tests for the SDK, ingestion API and CLI replay rules.

Planned:

- Production-grade authentication, rate limiting and retention.
- AWS persistent storage (DynamoDB, S3) and infrastructure definitions.
- Deployment and monitoring.

See each workspace README for start commands and current limitations.
