// Replays a captured event against a local target and returns a comparison.
// Only localhost targets are allowed here. External targets must use the CLI.
import { NextResponse } from "next/server";
import {
  ReplayTargetError,
  buildReplayRequest,
  compareResponses,
  isLocalHost,
  parseTarget,
} from "@bug-time-machine/replay";
import { getEvent } from "../../../lib/api";

function normalizeBody(text: string): unknown {
  if (!text.trim()) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function POST(request: Request) {
  let payload: { eventId?: unknown; target?: unknown };

  try {
    payload = (await request.json()) as { eventId?: unknown; target?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Request body must be JSON." },
      { status: 400 },
    );
  }

  if (typeof payload.eventId !== "string" || typeof payload.target !== "string") {
    return NextResponse.json(
      { error: "eventId and target are required." },
      { status: 400 },
    );
  }

  let target: URL;

  try {
    target = parseTarget(payload.target.trim());
  } catch (error) {
    const message =
      error instanceof ReplayTargetError ? error.message : "Invalid target URL.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (!isLocalHost(target.hostname)) {
    return NextResponse.json(
      {
        error:
          "The dashboard only replays against localhost. Use the CLI with --allow-external for other hosts.",
      },
      { status: 400 },
    );
  }

  const event = await getEvent(payload.eventId);

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  let replayRequest;

  try {
    replayRequest = buildReplayRequest(event, target);
  } catch (error) {
    const message =
      error instanceof ReplayTargetError
        ? error.message
        : "Could not build the replay request.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  let response: Response;

  try {
    response = await fetch(replayRequest.url, {
      method: replayRequest.method,
      headers: replayRequest.headers,
      body: replayRequest.body,
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return NextResponse.json(
      {
        error: `Could not reach ${target.origin}. Is the target server running?`,
      },
      { status: 502 },
    );
  }

  const replayBody = normalizeBody(await response.text());
  const comparison = compareResponses(
    { statusCode: event.response.statusCode, body: event.response.body },
    { statusCode: response.status, body: replayBody },
  );

  return NextResponse.json({
    replayUrl: replayRequest.url,
    status: response.status,
    body: replayBody,
    comparison,
  });
}
