# Bug Time Machine — Product Roadmap

**Vision:** Stop guessing. Rewind. Reproduce. Fix.

Bug Time Machine aims to help developers capture failed API requests, inspect their context, and reproduce bugs locally without manually reconstructing the original request.

This roadmap separates implemented functionality from planned work.

## Phase 1 — Foundation

**Status: In progress**

- [x] Initialize monorepo using npm workspaces.
- [x] Create shared TypeScript event contract.
- [x] Create Express capture SDK.
- [x] Implement basic sensitive-field redaction.
- [x] Create demo payment API.
- [x] Create ingestion API.
- [x] Verify local SDK capture and redaction.
- [ ] Verify SDK-to-ingestion end-to-end delivery.
- [ ] Add automated tests for event capture and validation.

## Phase 2 — Error Dashboard

**Status: Planned / In progress**

- [ ] Build dashboard layout.
- [ ] Display captured error events.
- [ ] Show error details and timestamps.
- [ ] Display request and response information.
- [ ] Add search and filtering.
- [ ] Add service and environment filters.
- [ ] Add event detail page.
- [ ] Add replay action.

## Phase 3 — Local Replay CLI

**Status: Planned**

- [ ] Build CLI package.
- [ ] Fetch an event by error ID.
- [ ] Reconstruct the original HTTP request.
- [ ] Replay requests against localhost.
- [ ] Display response status, headers, and body.
- [ ] Add explicit confirmation for external destinations.
- [ ] Add replay comparison between original and current responses.

## Phase 4 — AWS Infrastructure

**Status: Planned**

Target architecture:

- Amazon API Gateway for ingestion endpoints.
- AWS Lambda for event processing.
- Amazon DynamoDB for structured event storage.
- Amazon S3 for larger request or response payloads when needed.
- AWS IAM for least-privilege permissions.
- Amazon CloudWatch for logs and monitoring.

Tasks:

- [ ] Define infrastructure using AWS SAM, CDK, or Terraform.
- [ ] Implement Lambda ingestion handler.
- [ ] Configure DynamoDB table and indexes.
- [ ] Configure optional S3 payload storage.
- [ ] Configure IAM permissions.
- [ ] Deploy and test the ingestion service.
- [ ] Configure environment variables and secrets safely.

## Phase 5 — Security and Reliability

**Status: Planned / ongoing**

- [ ] Improve recursive payload sanitization.
- [ ] Add payload size and depth limits.
- [ ] Validate incoming event schemas.
- [ ] Add API authentication.
- [ ] Add rate limiting.
- [ ] Prevent replay against unintended external hosts.
- [ ] Add retention and deletion policies.
- [ ] Add automated security tests.
- [ ] Improve error handling and observability.

## Phase 6 — Final Demonstration

**Status: Planned**

The final demo should demonstrate the complete developer workflow:

1. Start the demo payment API.
2. Trigger a failed payment request.
3. Capture the failed request using the SDK.
4. Send the event to the ingestion service.
5. View the captured event in the dashboard.
6. Inspect the request, response, and error details.
7. Replay the request locally using the CLI.
8. Show how the developer can reproduce and investigate the failure.

## MVP Completion Criteria

The MVP is ready when:

- A developer can integrate the Express SDK.
- Failed API requests are captured and sanitized.
- Events are stored and retrievable.
- The dashboard displays captured events.
- A developer can replay an event against a local target.
- The complete workflow can be demonstrated reliably.
- Security limitations and supported behavior are documented.

## Future Possibilities

These are ideas, not committed MVP requirements:

- Support for additional backend frameworks.
- Replay support for multiple programming languages.
- Error grouping and duplicate detection.
- Regression detection.
- Team collaboration and shared workspaces.
- Integrations with GitHub, Slack, and issue trackers.
- AI-assisted error explanation and debugging suggestions.

---

**Important:** A roadmap item