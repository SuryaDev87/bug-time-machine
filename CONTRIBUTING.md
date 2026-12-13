# Contributing to Bug Time Machine

Thank you for contributing to Bug Time Machine!

This document defines the development workflow and standards for everyone working on the project.

## 1. Before You Start

Make sure you have:

- Node.js 20 or later
- npm
- Git
- VS Code (recommended)

Clone the repository and install dependencies:

```bash
git clone https://github.com/SuryaDev87/bug-time-machine.git
cd bug-time-machine
npm install
```

## 2. Understand the Project

Before making changes, read:

1. `README.md`
2. `AGENTS.md`
3. `SECURITY.md`
4. `docs/ARCHITECTURE.md`
5. `docs/API_CONTRACT.md`
6. `docs/TEAM_OWNERSHIP.md`

## 3. Branching Strategy

Do not work directly on `main`.

Create a separate branch for each feature or fix.

Examples:

```bash
git checkout main
git pull origin main
git checkout -b feature/dashboard-overview
```

Other branch naming conventions:

- `feature/feature-name`
- `fix/issue-name`
- `docs/documentation-update`
- `refactor/component-name`

## 4. Development Workflow

1. Pull the latest changes from `main`.
2. Create a feature branch.
3. Work only on your assigned area where possible.
4. Follow the shared API contract.
5. Test your changes locally.
6. Commit your changes with a clear message.
7. Push your branch.
8. Open a Pull Request into `main`.

## 5. Commit Message Convention

Use clear, descriptive commit messages.

Examples:

```bash
git commit -m "feat: add error event ingestion"
git commit -m "fix: redact sensitive request headers"
git commit -m "docs: update architecture documentation"
git commit -m "refactor: improve replay validation"
```

Suggested prefixes:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `refactor`: Code restructuring
- `test`: Tests
- `chore`: Maintenance

## 6. Code Standards

- Use TypeScript for application and package code.
- Keep functions focused and readable.
- Avoid unnecessary dependencies.
- Reuse shared types from `packages/contracts`.
- Handle errors explicitly.
- Do not hardcode credentials or secrets.
- Follow the security requirements in `SECURITY.md`.
- Update documentation when changing architecture or API behavior.

## 7. API Contract Rules

The shared `ErrorEvent` interface is maintained in:

`packages/contracts/src/index.ts`

If you change the event structure:

1. Update the shared interface.
2. Update the API contract documentation.
3. Update the SDK and ingestion API.
4. Check dashboard and CLI compatibility.
5. Test the complete event flow.

Do not independently create competing event formats in different packages.

## 8. Testing Before Pull Requests

Run the relevant build commands:

```bash
npm run build
```

Test the ingestion API and demo API locally when relevant.

For changes involving event capture, verify that:

- Failed requests are captured.
- Sensitive values are redacted.
- Valid events reach the ingestion API.
- Invalid events are rejected.
- Existing functionality continues to work.

## 9. Pull Request Guidelines

Every Pull Request should include:

- What changed?
- Why was it needed?
- Which application or package was affected?
- How was it tested?
- Screenshots for dashboard changes, where applicable.

Keep Pull Requests focused. Avoid combining unrelated features.

## 10. Security

Never commit:

- `.env` files
- API keys
- AWS credentials
- Access tokens
- Private customer data
- Unredacted production request payloads

Report security concerns privately rather than publishing exploit details.

Refer to `SECURITY.md` for the full security policy.

---

**Project:** Bug Time Machine
**Goal:** Stop guessing. Rewind. Reproduce. Fix.