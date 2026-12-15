import Link from "next/link";

export default function NotFound() {
  return (
    <div className="panel empty">
      <h2>Event not found</h2>
      <p>This event does not exist in the ingestion API.</p>
      <Link href="/">Back to all events</Link>
    </div>
  );
}
