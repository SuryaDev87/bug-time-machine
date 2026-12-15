#!/usr/bin/env node
// Command entry point for the Bug Time Machine CLI (list, show, replay).
// Run from the repo root: npm run start --workspace=apps/cli -- <command>
import readline from "node:readline/promises";
import process from "node:process";
import type { ErrorEvent } from "@bug-time-machine/contracts";
import {
  ReplayTargetError,
  buildReplayRequest,
  compareResponses,
  isLocalHost,
  parseTarget,
} from "@bug-time-machine/replay";

const USAGE = `Bug Time Machine CLI

Usage:
  btm list [--service <name>] [--environment <name>] [--search <text>]
  btm show <errorId>
  btm replay <errorId> --target <url> [--allow-external]

Options:
  --api <url>       Ingestion API URL (default: BUG_TIME_MACHINE_API_URL or http://localhost:4001)
  --target <url>    Replay destination. Localhost is the default safe target.
  --allow-external  Allow a non-localhost destination. Asks for confirmation.
  --help            Show this help text

Environment:
  BUG_TIME_MACHINE_API_URL  Ingestion API URL
`;

interface ParsedArgs {
  positionals: string[];
  flags: Record<string, string | true>;
}

function parseArgs(argv: string[]): ParsedArgs {
  const positionals: string[] = [];
  const flags: Record<string, string | true> = {};
  const valueFlags = new Set([
    "service",
    "environment",
    "search",
    "api",
    "target",
  ]);

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg.startsWith("--")) {
      const name = arg.slice(2);

      if (valueFlags.has(name)) {
        const value = argv[i + 1];

        if (value === undefined || value.startsWith("--")) {
          throw new Error(`Missing value for --${name}`);
        }

        flags[name] = value;
        i++;
      } else {
        flags[name] = true;
      }
    } else {
      positionals.push(arg);
    }
  }

  return { positionals, flags };
}

function getApiUrl(flags: ParsedArgs["flags"]): string {
  const value =
    typeof flags.api === "string"
      ? flags.api
      : process.env.BUG_TIME_MACHINE_API_URL ?? "http://localhost:4001";

  return value.replace(/\/$/, "");
}

async function apiRequest<T>(
  apiUrl: string,
  path: string,
): Promise<{ status: number; body: T }> {
  let response: Response;

  try {
    response = await fetch(`${apiUrl}${path}`, {
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new Error(
      `Cannot reach the ingestion API at ${apiUrl}. Is it running?`,
    );
  }

  const text = await response.text();
  let body: unknown = undefined;

  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  return { status: response.status, body: body as T };
}

async function fetchEvent(apiUrl: string, id: string): Promise<ErrorEvent> {
  const { status, body } = await apiRequest<ErrorEvent | { message?: string }>(
    apiUrl,
    `/events/${encodeURIComponent(id)}`,
  );

  if (status === 404) {
    throw new Error(`Event not found: ${id}`);
  }

  if (status !== 200) {
    throw new Error(`Unexpected API response: HTTP ${status}`);
  }

  return body as ErrorEvent;
}

function formatCell(value: string, width: number): string {
  return value.length > width ? `${value.slice(0, width - 1)}…` : value;
}

async function commandList(flags: ParsedArgs["flags"]): Promise<number> {
  const apiUrl = getApiUrl(flags);
  const { status, body } = await apiRequest<{ events?: ErrorEvent[] }>(
    apiUrl,
    "/events",
  );

  if (status !== 200 || !body?.events) {
    throw new Error(`Unexpected API response: HTTP ${status}`);
  }

  const service = typeof flags.service === "string" ? flags.service : undefined;
  const environment =
    typeof flags.environment === "string" ? flags.environment : undefined;
  const search =
    typeof flags.search === "string" ? flags.search.toLowerCase() : undefined;

  const events = body.events
    .filter((event) => !service || event.service === service)
    .filter((event) => !environment || event.environment === environment)
    .filter((event) => {
      if (!search) return true;
      return JSON.stringify(event).toLowerCase().includes(search);
    })
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  if (events.length === 0) {
    console.log("No events found.");
    return 0;
  }

  console.log(
    ["ERROR ID", "TIME", "STATUS", "SERVICE", "METHOD", "PATH"].join(" | "),
  );
  console.log("-".repeat(100));

  for (const event of events) {
    console.log(
      [
        formatCell(event.errorId, 8),
        formatCell(event.timestamp, 24),
        String(event.response.statusCode),
        formatCell(event.service, 18),
        formatCell(event.request.method, 6),
        formatCell(event.request.url, 30),
      ].join(" | "),
    );
  }

  return 0;
}

async function commandShow(
  id: string | undefined,
  flags: ParsedArgs["flags"],
): Promise<number> {
  if (!id) {
    console.error("Missing errorId. Usage: btm show <errorId>");
    return 1;
  }

  const event = await fetchEvent(getApiUrl(flags), id);
  console.log(JSON.stringify(event, null, 2));
  return 0;
}

async function confirmExternal(target: URL): Promise<boolean> {
  if (!process.stdin.isTTY) {
    throw new ReplayTargetError(
      "External replay needs an interactive confirmation. Run the command in a terminal.",
    );
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question(
      `The target ${target.host} is not localhost. Send the captured request there? [y/N] `,
    );
    return answer.trim().toLowerCase() === "y" || answer.trim().toLowerCase() === "yes";
  } finally {
    rl.close();
  }
}

async function commandReplay(
  id: string | undefined,
  flags: ParsedArgs["flags"],
): Promise<number> {
  if (!id || typeof flags.target !== "string") {
    console.error(
      "Missing arguments. Usage: btm replay <errorId> --target <url> [--allow-external]",
    );
    return 1;
  }

  const target = parseTarget(flags.target);
  const isLocal = isLocalHost(target.hostname);

  if (!isLocal) {
    if (flags["allow-external"] !== true) {
      throw new ReplayTargetError(
        `Target "${target.host}" is not localhost. Use --allow-external to approve it.`,
      );
    }

    const approved = await confirmExternal(target);

    if (!approved) {
      console.log("Replay cancelled.");
      return 1;
    }
  }

  const event = await fetchEvent(getApiUrl(flags), id);
  const replayRequest = buildReplayRequest(event, target);

  console.log(`Original: ${event.request.method} ${event.request.url} -> ${event.response.statusCode}`);
  console.log(`Replaying: ${replayRequest.method} ${replayRequest.url}`);

  let response: Response;

  try {
    response = await fetch(replayRequest.url, {
      method: replayRequest.method,
      headers: replayRequest.headers,
      body: replayRequest.body,
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Replay request failed: ${message}`);
    console.error("Check that the target server is running and reachable.");
    return 1;
  }

  const replayBodyText = await response.text();
  let replayBody: unknown = replayBodyText;

  if (replayBodyText) {
    try {
      replayBody = JSON.parse(replayBodyText);
    } catch {
      replayBody = replayBodyText;
    }
  } else {
    replayBody = undefined;
  }

  const comparison = compareResponses(
    { statusCode: event.response.statusCode, body: event.response.body },
    { statusCode: response.status, body: replayBody },
  );

  console.log("");
  console.log("=== Replay Report ===");
  console.log(`Original status:   ${event.response.statusCode}`);
  console.log(`Replay status:     ${response.status}`);
  console.log("Replay headers:");
  response.headers.forEach((value, key) => {
    console.log(`  ${key}: ${value}`);
  });
  console.log("Original body:");
  console.log(JSON.stringify(event.response.body, null, 2));
  console.log("Replay body:");
  console.log(JSON.stringify(replayBody, null, 2));
  console.log("");
  console.log(`Verdict: ${comparison.verdict.toUpperCase()}`);
  console.log(comparison.summary);

  return 0;
}

async function main(argv: string[]): Promise<number> {
  const { positionals, flags } = parseArgs(argv);
  const command = positionals[0];

  if (!command || flags.help === true || command === "help") {
    console.log(USAGE);
    return command ? 0 : 1;
  }

  switch (command) {
    case "list":
      return commandList(flags);
    case "show":
      return commandShow(positionals[1], flags);
    case "replay":
      return commandReplay(positionals[1], flags);
    default:
      console.error(`Unknown command: ${command}\n`);
      console.log(USAGE);
      return 1;
  }
}

main(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error: unknown) => {
    if (error instanceof ReplayTargetError) {
      console.error(`Blocked: ${error.message}`);
    } else {
      console.error(error instanceof Error ? error.message : String(error));
    }
    process.exitCode = 1;
  });
