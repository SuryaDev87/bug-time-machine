// Event list page with service, environment and text filters.
// Start the dashboard with: npm run dev:dashboard (http://localhost:3000)
import Link from "next/link";
import { getEvents } from "../lib/api";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  service?: string;
  environment?: string;
  q?: string;
}>;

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

  return (
    <>
      <h1>Captured errors</h1>
      <p className="page-intro">
        {events.length} captured event{events.length === 1 ? "" : "s"}
        {filtered.length !== events.length
          ? `, ${filtered.length} shown`
          : ""}
        .
      </p>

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
                No events captured yet. Send a failing request to the demo API
                to create one.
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
