// Express app for the ingestion API. See apps/api/README.md for how to start it.
import express from "express";
import type { ErrorEvent } from "@bug-time-machine/contracts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isValidErrorEvent(value: unknown): value is ErrorEvent {
  if (!isRecord(value)) return false;

  if (
    typeof value.errorId !== "string" ||
    value.errorId.length === 0 ||
    typeof value.timestamp !== "string" ||
    Number.isNaN(Date.parse(value.timestamp)) ||
    typeof value.service !== "string" ||
    value.service.length === 0 ||
    typeof value.environment !== "string"
  ) {
    return false;
  }

  const { request, response, error } = value;

  if (!isRecord(request) || !isRecord(response) || !isRecord(error)) {
    return false;
  }

  if (
    typeof request.method !== "string" ||
    typeof request.url !== "string" ||
    !isRecord(request.headers) ||
    !isRecord(request.query)
  ) {
    return false;
  }

  if (
    typeof response.statusCode !== "number" ||
    !Number.isInteger(response.statusCode)
  ) {
    return false;
  }

  if (typeof error.name !== "string" || typeof error.message !== "string") {
    return false;
  }

  return true;
}

export function createApp(): express.Express {
  const app = express();

  // Limit incoming payload size.
  app.use(express.json({ limit: "256kb" }));

  // Temporary storage. Replace with persistent storage before production.
  const events = new Map<string, ErrorEvent>();

  app.get("/health", (_req, res) => {
    res.json({
      status: "healthy",
      service: "bug-time-machine-ingestion-api",
    });
  });

  app.post("/events", (req, res) => {
    const event: unknown = req.body;

    if (!isValidErrorEvent(event)) {
      return res.status(400).json({
        success: false,
        message: "Invalid error event",
      });
    }

    if (events.has(event.errorId)) {
      return res.status(409).json({
        success: false,
        message: "Event already exists",
      });
    }

    events.set(event.errorId, event);

    console.log(
      `[Ingestion] Stored event ${event.errorId} from ${event.service}`,
    );

    return res.status(201).json({
      success: true,
      message: "Error event stored",
      errorId: event.errorId,
    });
  });

  app.get("/events", (_req, res) => {
    return res.json({
      count: events.size,
      events: Array.from(events.values()),
    });
  });

  app.get("/events/:id", (req, res) => {
    const event = events.get(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.json(event);
  });

  return app;
}
