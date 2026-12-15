import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Empty, PageHeader, Tabs } from "@/components/ui";
import { getCRM } from "@/lib/crm";
import { formatDate, formatDateTime, slug } from "@/lib/format";

export const metadata: Metadata = { title: "Booking Requests" };

const STATUSES = ["Pending", "Confirmed", "Dismissed"];

type Props = { searchParams: Promise<{ status?: string }> };

export default async function BookingRequestsPage({ searchParams }: Props) {
  const { status = "pending" } = await searchParams;
  const crm = await getCRM();
  const current = STATUSES.find((s) => slug(s) === status) ?? "Pending";
  const rows = crm.bookingRequests.filter((b) => b.status === current);

  return (
    <>
      <PageHeader title={<>Booking<br />Requests</>} subtitle="Requests from the website, WhatsApp and phone. Staff confirm them into appointments in Airtable." />

      <Tabs
        current={slug(current)}
        items={STATUSES.map((s) => ({
          key: slug(s),
          label: s,
          href: `/booking-requests?status=${slug(s)}`,
          count: crm.bookingRequests.filter((b) => b.status === s).length,
        }))}
      />

      {rows.length === 0 ? (
        <div className="glass">
          <Empty>No {current.toLowerCase()} requests.</Empty>
        </div>
      ) : (
        <div className="request-grid">
          {rows.map((b) => (
            <article key={b.id} className="glass request">
              <div className="row-between">
                <strong className="request-name">{b.name}</strong>
                <Badge value={b.source} />
              </div>
              <div className="muted">{b.phone}</div>
              <dl className="details details-compact">
                <dt>Service</dt>
                <dd>
                  {b.service}
                  {b.matchedTreatment && b.matchedTreatment !== b.service && <span className="muted"> → {b.matchedTreatment}</span>}
                </dd>
                <dt>Wants</dt>
                <dd>
                  {formatDate(b.requestedDate)}, {b.requestedTime}
                </dd>
                {b.reason && (
                  <>
                    <dt>Reason</dt>
                    <dd>{b.reason}</dd>
                  </>
                )}
              </dl>
              <div className="request-foot">
                <span className="muted small">Submitted {formatDateTime(b.submittedAt)}</span>
                {b.patientId ? (
                  <Link className="link small" href={`/patients/${b.patientId}`}>
                    View patient →
                  </Link>
                ) : (
                  <Badge value={b.status} />
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
