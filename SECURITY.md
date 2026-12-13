
# Security Policy

## Overview

Security is a core design requirement of Bug Time Machine.

The platform captures API request and response context to help developers reproduce failures. This information may contain sensitive application data.

The project aims to minimize sensitive data collection, sanitize captured information, and ensure replay operations are performed safely.

## Supported Versions

During active development, security fixes are primarily applied to the latest version on the main branch.

| Version | Security Support |
|---|---|
| Main branch | Active development |
| Older versions | Not guaranteed |

## Sensitive Data Protection

The capture SDK should:

- Redact passwords and password-like fields.
- Redact authentication tokens and secrets.
- Exclude authorization headers.
- Exclude cookies and session identifiers.
- Avoid capturing unnecessary personal information.
- Apply payload size limits.
- Sanitize both request and response data.

Redaction must happen before data is transmitted to the ingestion service.

The current prototype implements an initial redaction mechanism. It is not yet a complete production-grade data-loss prevention system.

## API Security

Production ingestion services must implement:

- Authentication for SDK clients.
- Authorization and tenant isolation.
- Request validation.
- Payload size restrictions.
- Rate limiting.
- Secure transport using HTTPS.
- Safe error handling.
- Appropriate retention and deletion policies.

## Replay Security

Captured requests are untrusted data.

The replay system must:

- Default to localhost destinations.
- Require explicit user approval for external destinations.
- Never automatically replay requests against production.
- Reject unsupported protocols.
- Filter sensitive headers.
- Prevent server-side request forgery.
- Avoid executing captured scripts or commands.

## Infrastructure Security

When AWS infrastructure is introduced:

- Follow least-privilege IAM principles.
- Keep credentials outside source control.
- Use environment-specific configuration.
- Restrict access to stored error events.
- Configure appropriate encryption.
- Avoid public access to private S3 buckets.
- Apply retention policies to stored data.

## Reporting a Vulnerability

If you discover a security vulnerability:

1. Do not publish exploit details publicly.
2. Do not include real user credentials or private data in reports.
3. Contact the project maintainers privately through the repository owner's GitHub contact channel.
4. Include the affected component, impact and reproduction steps where safe.

Please allow maintainers reasonable time to investigate and address reported issues before public disclosure.

## Security Disclaimer

Bug Time Machine is currently an experimental prototype.

It should not be used to collect sensitive production traffic or confidential user information until the security controls have been reviewed, tested and strengthened.
