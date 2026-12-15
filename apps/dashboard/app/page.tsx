// Event list page with service, environment and text filters.
// Start the dashboard with: npm run dev:dashboard (http://localhost:3000)
import Link from "next/link";
import CopyButton from "../components/CopyButton";
import { getEvents } from "../lib/api";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  service?: string;
  environment?: string;
  q?: string;
}>;

const CURL_EXAMPLE = `curl -X POST http://localhost:4000/api/payment \\
  -H "Content-Type: application/json" \\
  -d '{"amount":4999,"currency":"INR","cardToken":"test_secret_token"}'`;

const REPLAY_EXAMPLE = `npm run dev:cli -- replay <errorId> --target http://localhost:4000`;

function statusClass(statusCode: number): string {
  if (statusCode >= 500) return "status-5xx";
  if (statusCode >= 400) return "status-4xx";
  return "status-other";
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const events = await getEvents();

  const services = Array.from(new Set(events.map((e) => e.service))).sort();
  const environments = Array.from(
    new Set(events.map((e) => e.environment)),
  ).sort();

  const service = params.service ?? "";
  const environment = params.environment ?? "";
  const q = (params.q ?? "").trim().toLowerCase();

  const filtered = events
    .filter((event) => !service || event.service === service)
    .filter((event) => !environment || event.environment === environment)
    .filter((event) => {
      if (!q) return true;
      return JSON.stringify(event).toLowerCase().includes(q);
    })
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const serverErrors = events.filter((e) => e.response.statusCode >= 500).length;
  const clientErrors = events.filter(
    (e) => e.response.statusCode >= 400 && e.response.statusCode < 500,
  ).length;

  return (
    <>
      <h1>Captured errors</h1>
      <p className="page-intro">
        Failed API requests that Bug Time Machine saved, with secrets hidden.
      </p>

      <div className="stats">
        <div className="stat">
          <div className="stat-label">Total events</div>
          <div className="stat-value">{events.length}</div>
          <div className="stat-note">All captured failures</div>
        </div>
        <div className="stat stat-danger">
          <div className="stat-label">Server errors</div>
          <div className="stat-value">{serverErrors}</div>
          <div className="stat-note">Status 500 and above</div>
        </div>
        <div className="stat stat-warning">
          <div className="stat-label">Client errors</div>
          <div className="stat-value">{clientErrors}</div>
          <div className="stat-note">Status 400 to 499</div>
        </div>
        <div className="stat">
          <div className="stat-label">Services</div>
          <div className="stat-value">{services.length}</div>
          <div className="stat-note">Apps sending events</div>
        </div>
      </div>

      <details className="panel howto" open={events.length === 0}>
        <summary>How to use this dashboard</summary>
        <div className="howto-body">
          <div className="step">
            <span className="step-number">1</span>
            <div>
              <h3>Send a request that fails</h3>
              <p>
                Start the demo API with <code>npm start</code> from the project
                root. Then send a request to an endpoint that returns an error.
                This one always returns HTTP 500:
              </p>
              <div className="copy-row">
                <pre>{CURL_EXAMPLE}</pre>
                <CopyButton text={CURL_EXAMPLE} label="Copy request" />
              </div>
            </div>
          </div>

          <div className="step">
            <span className="step-number">2</span>
            <div>
              <h3>Open the captured event</h3>
              <p>
                Refresh this page and click an event. You can see the request,
                the response and the error. Secrets like{" "}
                <code>cardToken</code> show as <code>[REDACTED]</code>.
              </p>
            </div>
          </div>

          <div className="step">
            <span className="step-number">3</span>
            <div>
              <h3>Replay it and compare</h3>
              <p>
                On the event page, press <strong>Replay now</strong> to send the
                same request to your local server (default{" "}
                <code>http://localhost:4000</code>). The dashboard compares the
                new response with the original one and shows a verdict:
                REPRODUCED, PARTIAL or NOT-REPRODUCED.
              </p>
              <p>
                You can also use the CLI for more options, such as filters and
                external targets:
              </p>
              <div className="copy-row">
                <pre>{REPLAY_EXAMPLE}</pre>
                <CopyButton text={REPLAY_EXAMPLE} label="Copy command" />
              </div>
            </div>
          </div>
        </div>
      </details>

      <form className="panel filters" method="get">
        <label className="field">
          Service
          <select name="service" defaultValue={service}>
            <option value="">All services</option>
            {services.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          Environment
          <select name="environment" defaultValue={environment}>
            <option value="">All environments</option>
            {environments.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          Search
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Path, error, body..."
          />
        </label>

        <button type="submit">Apply filters</button>
        <Link href="/" className="button button-secondary">
          Reset
        </Link>
      </form>

      <div className="panel table-wrap">
        {filtered.length === 0 ? (
          <div className="empty">
            {events.length === 0 ? (
              <>
                No events captured yet. Follow step 1 above to create one.
              </>
            ) : (
              <>No events match the current filters.</>
            )}
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Status</th>
                <th>Service</th>
                <th>Environment</th>
                <th>Request</th>
                <th>Error</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((event) => (
                <tr key={event.errorId}>
                  <td className="mono">
                    <Link href={`/events/${event.errorId}`}>
                      {new Date(event.timestamp).toLocaleString()}
                    </Link>
                  </td>
                  <td>
                    <span
                      className={`badge ${statusClass(event.response.statusCode)}`}
                    >
                      {event.response.statusCode}
                    </span>
                  </td>
                  <td>{event.service}</td>
                  <td className="muted">{event.environment}</td>
                  <td className="mono">
                    {event.request.method} {event.request.url}
                  </td>
                  <td>{event.error.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
