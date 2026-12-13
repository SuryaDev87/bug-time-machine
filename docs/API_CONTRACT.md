
# API Contract

## 1. Purpose

This document defines the shared data structures and HTTP endpoints used by Bug Time Machine.

All components must follow this contract.

The canonical TypeScript interfaces are maintained in:

`packages/contracts/src/index.ts`

## 2. ErrorEvent

An ErrorEvent represents a captured failed API response.

### Structure

```json
{
  "errorId": "uuid",
  "timestamp": "ISO-8601 timestamp",
  "service": "demo-payment-api",
  "environment": "development",
  "request": {
    "method": "POST",
    "url": "/api/payment",
    "headers": {
      "content-type": "application/json"
    },
    "query": {},
    "body": {
      "amount": 4999,
      "currency": "INR",
      "cardToken": "[REDACTED]"
    }
  },
  "response": {
    "statusCode": 500,
    "body": {
      "success": false,
      "message": "Payment gateway unavailable"
    }
  },
  "error": {
    "name": "HttpError",
    "message": "Payment gateway unavailable"
  }
}
```

This is an illustrative example. Sensitive values must be redacted before transmission.

## 3. Event Fields

| Field | Type | Description |
|---|---|---|
| errorId | string | Unique event identifier |
| timestamp | string | Event creation time |
| service | string | Source application |
| environment | string | Application environment |
| request.method | string | HTTP method |
| request.url | string | Request path |
| request.headers | object | Allowlisted headers |
| request.query | object | Sanitized query parameters |
| request.body | unknown | Sanitized request body |
| response.statusCode | number | HTTP response status |
| response.body | unknown | Sanitized response body |
| error.name | string | Error classification |
| error.message | string | Human-readable error |

## 4. Ingestion API

Base URL:

`http://localhost:4001`

### Health Check

`GET /health`

Expected response:

```json
{
  "status": "healthy",
  "service": "bug-time-machine-ingestion-api"
}
```

### Submit Event

`POST /events`

Content-Type:

`application/json`

Request body:

A valid ErrorEvent.

Success response: HTTP 201

```json
{
  "success": true,
  "message": "Error event stored",
  "errorId": "uuid"
}
```

Possible errors:

- 400: Invalid event.
- 409: Duplicate event identifier.

### List Events

`GET /events`

Success response:

```json
{
  "count": 1,
  "events": []
}
```

### Get Event

`GET /events/:id`

Returns a single event.

Possible errors:

- 404: Event not found.

## 5. Contract Rules

- Use the shared ErrorEvent interface.
- Keep field names consistent.
- Use ISO-8601 timestamps.
- Use unique event identifiers.
- Sanitize sensitive data before transmission.
- Do not add breaking fields without coordinating with affected teams.
- Update this document whenever the contract changes.

## 6. Planned Extensions

The following fields may be introduced after coordinated design:

- Request correlation ID.
- SDK version.
- Application version.
- Capture source.
- Replay metadata.
- Reproduction status.
- Event retention metadata.

These are planned extensions, not current contract guarantees.
