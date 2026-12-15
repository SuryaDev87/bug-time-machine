"use client";

// "Replay now" button for the event detail page. Calls the dashboard replay route.
import { useState } from "react";
import CopyButton from "./CopyButton";

interface ReplayResult {
  replayUrl: string;
  status: number;
  body: unknown;
  comparison: {
    statusMatch: boolean;
    bodyMatch: boolean;
    verdict: "reproduced" | "partial" | "not-reproduced";
    summary: string;
  };
}

export default function ReplayPanel({
  eventId,
  cliCommand,
}: {
  eventId: string;
  cliCommand: string;
}) {
  const [target, setTarget] = useState("http://localhost:4000");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReplayResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function replay() {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/replay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, target }),
      });
      const data = (await response.json()) as ReplayResult & { error?: string };

      if (!response.ok) {
        setError(data.error ?? `Replay failed with HTTP ${response.status}.`);
        return;
      }

      setResult(data);
    } catch {
      setError("Could not reach the dashboard server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel">
      <h2>Replay locally</h2>
      <p className="muted" style={{ marginTop: 0 }}>
        Send this request again to a local server and compare the response with
        the original failure.
      </p>

      <div className="replay-command">
        <label className="field">
          Local target
          <input
            type="text"
            value={target}
            onChange={(event) => setTarget(event.target.value)}
            placeholder="http://localhost:4000"
          />
        </label>
        <button type="button" onClick={replay} disabled={loading}>
          {loading ? "Replaying..." : "Replay now"}
        </button>
      </div>

      {error && (
        <p className="status-5xx" role="alert" style={{ marginBottom: 0 }}>
          {error}
        </p>
      )}

      {result && (
        <div style={{ marginTop: 16 }}>
          <p>
            <span
              className={`badge ${
                result.comparison.verdict === "reproduced"
                  ? "verdict-reproduced"
                  : result.comparison.verdict === "partial"
                    ? "verdict-partial"
                    : "verdict-failed"
              }`}
            >
              {result.comparison.verdict.toUpperCase()}
            </span>{" "}
            {result.comparison.summary}
          </p>
          <p className="mono muted" style={{ marginTop: 0 }}>
            {result.replayUrl} returned HTTP {result.status}
          </p>
          <h2>Replay response body</h2>
          <pre>
            {result.body === undefined
              ? "(empty)"
              : typeof result.body === "string"
                ? result.body
                : JSON.stringify(result.body, null, 2)}
          </pre>
        </div>
      )}

      <p className="muted" style={{ marginBottom: 8 }}>
        Or use the CLI with more options:
      </p>
      <div className="replay-command">
        <pre>{cliCommand}</pre>
        <CopyButton text={cliCommand} />
      </div>
    </section>
  );
}
