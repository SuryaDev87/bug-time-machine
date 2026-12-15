// Event detail page: request and response context plus the CLI replay command.
import Link from "next/link";
import { notFound } from "next/navigation";
import ReplayPanel from "../../../components/ReplayPanel";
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
        <h2 className="section-gap">Headers</h2>
        <pre>{renderJson(event.request.headers)}</pre>
        <h2 className="section-gap">Query</h2>
        <pre>{renderJson(event.request.query)}</pre>
        <h2 className="section-gap">Body</h2>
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
        <h2 className="section-gap">Body</h2>
        <pre>{renderJson(event.response.body)}</pre>
      </section>

      <ReplayPanel eventId={event.errorId} cliCommand={replayCommand} />
    </>
  );
}
