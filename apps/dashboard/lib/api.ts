// Server-side data access for the dashboard. Start the ingestion API first (npm run dev:api).
import type { ErrorEvent } from "@bug-time-machine/contracts";

export const API_URL = (
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:4001"
).replace(/\/$/, "");

async function requestJson<T>(path: string): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new Error(
      `Cannot reach the ingestion API at ${API_URL}. Start it with "npm run dev:api".`,
    );
  }

  if (!response.ok) {
    throw new Error(`Ingestion API returned HTTP ${response.status}.`);
  }

  return (await response.json()) as T;
}

export async function getEvents(): Promise<ErrorEvent[]> {
  const data = await requestJson<{ events: ErrorEvent[] }>("/events");
  return data.events;
}

export async function getEvent(id: string): Promise<ErrorEvent | null> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}/events/${encodeURIComponent(id)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new Error(
      `Cannot reach the ingestion API at ${API_URL}. Start it with "npm run dev:api".`,
    );
  }

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(`Ingestion API returned HTTP ${response.status}.`);
  }

  return (await response.json()) as ErrorEvent;
}
