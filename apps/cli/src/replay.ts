// Replay building blocks: target safety checks, request rebuild and response comparison.
// Start the CLI with: npm run start --workspace=apps/cli -- replay <errorId> --target <url>
import type { ErrorEvent } from "@bug-time-machine/contracts";

export class ReplayTargetError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReplayTargetError";
  }
}

const LOCAL_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "::1",
  "::ffff:127.0.0.1",
]);

const BLOCKED_HOSTS = new Set([
  "0.0.0.0",
  "169.254.169.254",
  "metadata.google.internal",
  "metadata",
]);

const SAFE_HEADERS = ["content-type", "accept", "accept-language", "x-request-id"];

const ALLOWED_METHODS = new Set([
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "HEAD",
  "OPTIONS",
]);

function normalizeHost(hostname: string): string {
  return hostname.toLowerCase().replace(/^\[|\]$/g, "");
}

export function isLocalHost(hostname: string): boolean {
  return LOCAL_HOSTS.has(normalizeHost(hostname));
}

function isBlockedHost(hostname: string): boolean {
  const host = normalizeHost(hostname);

  if (BLOCKED_HOSTS.has(host)) return true;

  // Link-local range (AWS/GCP metadata, etc.)
  if (host.startsWith("169.254.")) return true;

  return false;
}

export function parseTarget(raw: string): URL {
  let target: URL;

  try {
    target = new URL(raw);
  } catch {
    throw new ReplayTargetError(`Invalid target URL: ${raw}`);
  }

  if (target.protocol !== "http:" && target.protocol !== "https:") {
    throw new ReplayTargetError(
      `Unsupported protocol "${target.protocol}". Only http and https are allowed.`,
    );
  }

  if (target.username || target.password) {
    throw new ReplayTargetError("Target URL must not contain credentials.");
  }

  if (isBlockedHost(target.hostname)) {
    throw new ReplayTargetError(
      `Target host "${target.hostname}" is blocked for safety.`,
    );
  }

  return target;
}

export interface ReplayRequest {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string;
}

export function buildReplayRequest(
  event: ErrorEvent,
  target: URL,
): ReplayRequest {
  const method = event.request.method.toUpperCase();

  if (!ALLOWED_METHODS.has(method)) {
    throw new ReplayTargetError(`Unsupported HTTP method: ${method}`);
  }

  const originalPath = event.request.url.split("?")[0] || "/";
  const basePath = target.pathname.replace(/\/$/, "");
  const path = originalPath.startsWith("/")
    ? originalPath
    : `/${originalPath}`;

  const url = new URL(`${basePath}${path}`, target.origin);

  for (const [key, value] of Object.entries(event.request.query ?? {})) {
    if (value === undefined || value === null) continue;
    url.searchParams.append(
      key,
      typeof value === "string" ? value : JSON.stringify(value),
    );
  }

  const headers: Record<string, string> = {};

  for (const key of SAFE_HEADERS) {
    const value = event.request.headers?.[key];

    if (typeof value === "string") {
      headers[key] = value;
    }
  }

  // Never replay captured credentials.
  delete headers.authorization;
  delete headers.cookie;

  const body =
    method === "GET" || method === "HEAD" || event.request.body === undefined
      ? undefined
      : JSON.stringify(event.request.body);

  return { url: url.toString(), method, headers, body };
}

export interface ReplayComparison {
  statusMatch: boolean;
  bodyMatch: boolean;
  verdict: "reproduced" | "partial" | "not-reproduced";
  summary: string;
}

function normalizeBody(body: unknown): unknown {
  if (typeof body !== "string") return body;

  const trimmed = body.trim();

  if (trimmed === "") return "";

  try {
    return JSON.parse(trimmed);
  } catch {
    return trimmed;
  }
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "undefined";
  }

  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }

  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, item]) => item !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, item]) => `${JSON.stringify(key)}:${stableStringify(item)}`);

  return `{${entries.join(",")}}`;
}

export function bodiesEqual(original: unknown, replay: unknown): boolean {
  return (
    stableStringify(normalizeBody(original)) ===
    stableStringify(normalizeBody(replay))
  );
}

export function compareResponses(
  original: { statusCode: number; body?: unknown },
  replay: { statusCode: number; body?: unknown },
): ReplayComparison {
  const statusMatch = original.statusCode === replay.statusCode;
  const bodyMatch = bodiesEqual(original.body, replay.body);

  if (statusMatch && bodyMatch) {
    return {
      statusMatch,
      bodyMatch,
      verdict: "reproduced",
      summary: "Status and response body match the original failure.",
    };
  }

  if (statusMatch) {
    return {
      statusMatch,
      bodyMatch,
      verdict: "partial",
      summary: "Status matches, but the response body differs.",
    };
  }

  return {
    statusMatch,
    bodyMatch,
    verdict: "not-reproduced",
    summary: `Status differs: original ${original.statusCode}, replay ${replay.statusCode}.`,
  };
}
