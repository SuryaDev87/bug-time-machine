// Event detail page: request and response context plus the CLI replay command.
import Link from "next/link";
import { notFound } from "next/navigation";
import CopyButton from "../../../components/CopyButton";
import { getEvent } from "../../../lib/api";

export const dynamic = "force-dynamic";

function renderJson(value: unknown): string {
  if (value === undefined) return "(empty)";
  if (typeof value === "string") return value;
  return JSON.stringify(value, null, 2);
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getEvent(id);

  if (!event) {
    notFound();
  }

  const replayCommand = `npm run start --workspace=apps/cli -- replay ${event.errorId} --target http://localhost:4000`;

  return (
    <>
      <Link href="/" className="back-link">
        ← Back to all events
      </Link>

      <h1>{event.error.message}</h1>
      <p className="page-intro">
        {event.request.method} {event.request.url} ·{" "}
        {new Date(event.timestamp).toLocaleString()}
      </p>

      <section className="panel">
        <h2>Summary</h2>
        <dl className="summary-grid">
          <div>
            <dt>Error ID</dt>
            <dd className="mono">{event.errorId}</dd>
          </div>
          <div>
            <dt>Service</dt>
            <dd>{event.service}</dd>
          </div>
          <div>
            <dt>Environment</dt>
            <dd>{event.environment}</dd>
          </div>
          <div>
            <dt>Status code</dt>
            <dd>{event.response.statusCode}</dd>
          </div>
          <div>
            <dt>Error type</dt>
            <dd>{event.error.name}</dd>
          </div>
          <div>
            <dt>Timestamp</dt>
            <dd className="mono">{event.timestamp}</dd>
          </div>
        </dl>
      </section>

      <section className="panel">
        <h2>Request</h2>
        <dl className="summary-grid">
          <div>
            <dt>Method</dt>
            <dd>{event.request.method}</dd>
          </div>
          <div>
            <dt>URL</dt>
            <dd className="mono">{event.request.url}</dd>
          </div>
        </dl>
        <h2 style={{ marginTop: 16 }}>Headers</h2>
        <pre>{renderJson(event.request.headers)}</pre>
        <h2 style={{ marginTop: 16 }}>Query</h2>
        <pre>{renderJson(event.request.query)}</pre>
        <h2 style={{ marginTop: 16 }}>Body</h2>
        <pre>{renderJson(event.request.body)}</pre>
      </section>

      <section className="panel">
        <h2>Response</h2>
        <dl className="summary-grid">
          <div>
            <dt>Status code</dt>
            <dd>{event.response.statusCode}</dd>
          </div>
        </dl>
        <h2 style={{ marginTop: 16 }}>Body</h2>
        <pre>{renderJson(event.response.body)}</pre>
      </section>

      <section className="panel">
        <h2>Replay locally</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          Send this request again to a local server and compare the response
          with the original failure. Change the target URL to your local API
          address.
        </p>
        <div className="replay-command">
          <pre>{replayCommand}</pre>
          <CopyButton text={replayCommand} />
        </div>
      </section>
    </>
  );
}
