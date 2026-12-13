
import express from "express";
import type { ErrorEvent } from "@bug-time-machine/contracts";

const app = express();
const PORT = 4001;

// Limit incoming payload size.
app.use(express.json({ limit: "256kb" }));

// Temporary storage. We will replace this with DynamoDB.
const events = new Map<string, ErrorEvent>();

app.get("/health", (_req, res) => {
  res.json({
    status: "healthy",
    service: "bug-time-machine-ingestion-api",
  });
});

app.post("/events", (req, res) => {
  const event = req.body as ErrorEvent;

  if (
    !event ||
    typeof event.errorId !== "string" ||
    typeof event.timestamp !== "string" ||
    typeof event.service !== "string" ||
    typeof event.environment !== "string" ||
    !event.request ||
    !event.response ||
    !event.error ||
    typeof event.response.statusCode !== "number"
  ) {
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
    `[Ingestion] Stored event ${event.errorId} from ${event.service}`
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

app.listen(PORT, () => {
  console.log(`Ingestion API running at http://localhost:${PORT}`);
});
