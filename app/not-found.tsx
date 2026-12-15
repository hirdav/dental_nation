import Link from "next/link";

export default function NotFound() {
  return (
    <div className="glass empty-page">
      <h1>Not found</h1>
      <p className="muted">That record doesn&apos;t exist, or it was removed from Airtable.</p>
      <Link href="/" className="btn">
        Back to dashboard
      </Link>
    </div>
  );
}
