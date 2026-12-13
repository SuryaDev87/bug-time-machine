
# Team Ownership

## 1. Purpose

This document defines component ownership and collaboration responsibilities.

The goal is to allow parallel development while maintaining a consistent architecture.

## 2. Workstream Ownership

### Person 1 — Backend and AWS

Primary folders:

- `apps/api`
- `packages/contracts`
- `infrastructure`

Responsibilities:

- Ingestion API.
- Event validation.
- Persistent storage.
- AWS Lambda.
- API Gateway.
- DynamoDB integration.
- S3 integration.
- Backend testing.

### Person 2 — Frontend and Dashboard

Primary folder:

- `apps/dashboard`

Responsibilities:

- Next.js dashboard.
- Error overview.
- Error listing.
- Error details.
- Filters and search.
- Backend API integration.
- Responsive UI.

### Person 3 — SDK, CLI and Integration

Primary folders:

- `packages/express-sdk`
- `apps/cli`
- `apps/demo-api`

Responsibilities:

- Express capture SDK.
- Request and response capture.
- Sensitive-data redaction.
- CLI implementation.
- Local request replay.
- Replay comparison.
- End-to-end testing.
- Demo preparation.

The team should agree on ownership before changing shared contracts.

## 3. Shared Responsibilities

Everyone is responsible for:

- Reviewing security implications.
- Maintaining documentation.
- Testing their components.
- Reviewing relevant pull requests.
- Communicating breaking changes.
- Keeping the main branch stable.

## 4. Git Workflow

Use feature branches.

Suggested branches:

- `feature/aws-ingestion`
- `feature/dashboard`
- `feature/cli-replay`
- `feature/sdk-improvements`

Workflow:

1. Pull the latest main branch.
2. Create a feature branch.
3. Implement a focused change.
4. Test the change.
5. Commit with a meaningful message.
6. Push the branch.
7. Open a pull request.
8. Review and merge.

## 5. Shared Contract Coordination

The canonical contract is located at:

`packages/contracts/src/index.ts`

Any breaking contract change must be communicated to all affected workstreams before implementation.

## 6. Integration Milestones

### Milestone 1

Working SDK and demo API.

### Milestone 2

SDK connected to ingestion API.

### Milestone 3

Persistent event storage.

### Milestone 4

Dashboard displaying actual error events.

### Milestone 5

CLI replaying captured requests locally.

### Milestone 6

End-to-end demonstration and deployment.
