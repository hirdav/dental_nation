import Link from "next/link";
import { Badge, Empty, PageHeader, Panel, Person, Stat } from "@/components/ui";
import { getCRM } from "@/lib/crm";
import { clinicDay, formatDate, formatDateTime, formatMoney, formatTime, longDay, todayClinicDay } from "@/lib/format";

export default async function DashboardPage() {
  const crm = await getCRM();
  const today = todayClinicDay();
  const nowIso = new Date().toISOString();

  const todays = crm.appointments.filter((a) => a.scheduledAt && clinicDay(a.scheduledAt) === today);
  const upcoming = crm.appointments
    .filter((a) => a.status === "Booked" && a.scheduledAt && a.scheduledAt >= nowIso && clinicDay(a.scheduledAt) !== today)
    .slice(0, 6);
  const pending = crm.bookingRequests.filter((b) => b.status === "Pending");
  const billed = crm.appointments.filter((a) => a.status === "Completed").reduce((s, a) => s + a.cost, 0);
  const noShows = crm.appointments.filter((a) => a.status === "No Show");
  const lowStock = crm.medicines.filter((m) => m.stockStatus !== "In stock");
  const count = (s: string) => crm.patients.filter((p) => p.status === s).length;

  return (
    <>
      <PageHeader title="Dashboard" subtitle={longDay(today)} />

      <div className="stat-grid">
        <Stat label="Total patients" value={crm.patients.length} hint="All patients on record" href="/patients" />
        <Stat label="Today's appointments" value={todays.length} hint="Across all doctors" href={`/appointments?date=${today}`} />
        <Stat label="Active bookings" value={count("Appointment Booked")} hint="Patients with a booked appointment" href="/journey" />
        <Stat label="Treatments completed" value={count("Treatment Completed")} hint="Patients in the final stage" href="/journey" />
        <Stat label="Billed" value={formatMoney(billed)} hint="Completed appointments" />
        <Stat label="Pending requests" value={pending.length} hint="Waiting for review" href="/booking-requests" />
      </div>

      <div className="grid-2">
        <Panel title="Today's agenda" actions={<Link href="/appointments" className="link">All appointments →</Link>}>
          {todays.length === 0 ? (
            <Empty>No appointments today.</Empty>
          ) : (
            <ul className="agenda">
              {todays.map((a) => (
                <li key={a.id}>
                  <span className="agenda-time">{formatTime(a.scheduledAt)}</span>
                  <span className="agenda-body">
                    <Person name={a.patientName} href={a.patientId ? `/patients/${a.patientId}` : undefined} sub={`${a.treatmentName} · ${a.doctorName}`} />
                  </span>
                  <Badge value={a.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Pending booking requests" actions={<Link href="/booking-requests" className="link">Review →</Link>}>
          {pending.length === 0 ? (
            <Empty>Nothing waiting for review.</Empty>
          ) : (
            <ul className="list">
              {pending.map((b) => (
                <li key={b.id}>
                  <Person name={b.name} sub={`${b.service} · ${formatDate(b.requestedDate)}, ${b.requestedTime}`} />
                  <Badge value={b.source} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Coming up">
          {upcoming.length === 0 ? (
            <Empty>No upcoming bookings.</Empty>
          ) : (
            <ul className="list">
              {upcoming.map((a) => (
                <li key={a.id}>
                  <Person name={a.patientName} href={a.patientId ? `/patients/${a.patientId}` : undefined} sub={`${a.treatmentName} · ${a.doctorName}`} />
                  <span className="muted nowrap">{formatDateTime(a.scheduledAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Needs attention">
          <ul className="list">
            {noShows.map((a) => (
              <li key={a.id}>
                <Person name={a.patientName} href={a.patientId ? `/patients/${a.patientId}` : undefined} sub={`Missed ${a.treatmentName} on ${formatDate(a.scheduledAt)}`} />
                <Badge value="No Show" />
              </li>
            ))}
            {lowStock.map((m) => (
              <li key={m.id}>
                <Link href="/inventory" className="person">
                  <span className="avatar avatar-stock" aria-hidden>
                    Rx
                  </span>
                  <span>
                    <span className="person-name">{m.name}</span>
                    <span className="person-sub">
                      {m.stock} {m.unit} left, reorder at {m.reorderLevel}
                    </span>
                  </span>
                </Link>
                <Badge value={m.stockStatus} />
              </li>
            ))}
            {noShows.length + lowStock.length === 0 && <Empty>All clear.</Empty>}
          </ul>
        </Panel>
      </div>
    </>
  );
}
