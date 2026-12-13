import type { Request, Response, NextFunction, RequestHandler } from "express";
import type { ErrorEvent } from "@bug-time-machine/contracts";

interface BugTimeMachineOptions {
  service: string;
  environment?: string;
  ingestionUrl?: string;
  onError?: (event: ErrorEvent) => void;
}

const SENSITIVE_KEYS =
  /password|passwd|token|secret|authorization|cookie|api[_-]?key|cardnumber|cvv/i;

function sanitize(value: unknown, depth = 0): unknown {
  if (depth > 6) return "[MAX_DEPTH]";

  if (typeof value === "string") {
    return value.slice(0, 2000);
  }

  if (Array.isArray(value)) {
    return value.slice(0, 50).map((item) => sanitize(item, depth + 1));
  }

  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};

    for (const [key, item] of Object.entries(value)) {
      result[key] = SENSITIVE_KEYS.test(key)
        ? "[REDACTED]"
        : sanitize(item, depth + 1);
    }

    return result;
  }

  return value;
}

function safeHeaders(headers: Request["headers"]): Record<string, string> {
  const allowed = ["content-type", "user-agent", "x-request-id"];
  const result: Record<string, string> = {};

  for (const key of allowed) {
    const value = headers[key];

    if (typeof value === "string") {
      result[key] = value;
    }
  }

  return result;
}

export function bugTimeMachine(options: BugTimeMachineOptions): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    let capturedResponseBody: unknown;

    const originalJson = res.json.bind(res);

    res.json = ((body: unknown) => {
      capturedResponseBody = sanitize(body);
      return originalJson(body);
    }) as typeof res.json;

    res.on("finish", () => {
      if (res.statusCode < 500) return;

      const responseBody = capturedResponseBody as
        Record<string, unknown> | undefined;

      const event: ErrorEvent = {
        errorId: crypto.randomUUID(),
        timestamp: new Date().toISOString(),

        service: options.service,
        environment: options.environment ?? "development",

        request: {
          method: req.method,
          url: req.originalUrl.split("?")[0],
          headers: safeHeaders(req.headers),
          query: sanitize(req.query) as Record<string, unknown>,
          body: sanitize(req.body),
        },

        response: {
          statusCode: res.statusCode,
          body: capturedResponseBody,
        },

        error: {
          name: "HttpError",
          message:
            typeof responseBody?.message === "string"
              ? responseBody.message
              : `HTTP ${res.statusCode}`,
        },
      };

      try {
        options.onError?.(event);

        if (options.ingestionUrl) {
          void fetch(`${options.ingestionUrl}/events`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(event),
            signal: AbortSignal.timeout(3000),
          })
            .then(async (response) => {
              if (!response.ok) {
                console.error(
                  `[BugTimeMachine] Ingestion failed: HTTP ${response.status}`,
                );
                return;
              }

              console.log(
                `[BugTimeMachine] Event sent successfully: ${event.errorId}`,
              );
            })
            .catch((error) => {
              console.error(
                "[BugTimeMachine] Ingestion request failed:",
                error,
              );
            });
        }
      } catch (error) {
        console.error("[BugTimeMachine] Capture callback failed:", error);
      }
    });

    next();
  };
}
