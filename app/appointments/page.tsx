import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Empty, PageHeader, Person, Tabs } from "@/components/ui";
import { getCRM } from "@/lib/crm";
import { clinicDay, formatMoney, formatTime, longDay, todayClinicDay } from "@/lib/format";

export const metadata: Metadata = { title: "Appointments" };

type Props = { searchParams: Promise<{ view?: string; doctor?: string; date?: string }> };

function addDays(day: string, n: number) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export default async function AppointmentsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const crm = await getCRM();
  const today = todayClinicDay();
  const date = sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : undefined;
  const view = date ? "day" : sp.view === "past" || sp.view === "all" ? sp.view : "upcoming";
  const doctor = crm.doctors.find((d) => d.id === sp.doctor);

  let rows = crm.appointments.filter((a) => !doctor || a.doctorName === doctor.name);
  if (view === "day") rows = rows.filter((a) => a.scheduledAt && clinicDay(a.scheduledAt) === date);
  if (view === "upcoming") rows = rows.filter((a) => a.scheduledAt && clinicDay(a.scheduledAt) >= today);
  if (view === "past") rows = rows.filter((a) => a.scheduledAt && clinicDay(a.scheduledAt) < today).reverse();

  const groups = new Map<string, typeof rows>();
  for (const a of rows) {
    const key = a.scheduledAt ? clinicDay(a.scheduledAt) : "unscheduled";
    groups.set(key, [...(groups.get(key) ?? []), a]);
  }

  const link = (params: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ doctor: sp.doctor, ...params })) if (v) u.set(k, v);
    return `/appointments${u.size ? `?${u}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title={<>Appointment<br />Calendar</>}
        subtitle={view === "day" && date ? longDay(date) : `${rows.length} appointments`}
        actions={
          view === "day" && date ? (
            <div className="btn-group">
              <Link className="btn" href={link({ date: addDays(date, -1) })}>
                ← Prev
              </Link>
              <Link className="btn" href={link({ date: today })}>
                Today
              </Link>
              <Link className="btn" href={link({ date: addDays(date, 1) })}>
                Next →
              </Link>
            </div>
          ) : null
        }
      />

      <div className="toolbar">
        <Tabs
          current={view}
          items={[
            { key: "upcoming", label: "Upcoming", href: link({ view: "upcoming" }) },
            { key: "day", label: "Today", href: link({ date: date ?? today }) },
            { key: "past", label: "Past", href: link({ view: "past" }) },
            { key: "all", label: "All", href: link({ view: "all" }) },
          ]}
        />
        <div className="chips" aria-label="Filter by doctor">
          <Link className={`chip${!doctor ? " active" : ""}`} href={link({ doctor: undefined, view: view === "day" ? undefined : view, date })}>
            All doctors
          </Link>
          {crm.doctors.map((d) => {
            const u = new URLSearchParams({ doctor: d.id });
            if (date) u.set("date", date);
            else u.set("view", view);
            return (
              <Link key={d.id} className={`chip${doctor?.id === d.id ? " active" : ""}`} href={`/appointments?${u}`}>
                {d.name}
              </Link>
            );
          })}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="glass">
          <Empty>No appointments for this view.</Empty>
        </div>
      ) : (
        [...groups.entries()].map(([day, list]) => (
          <section key={day} className="glass day-group">
            <h2 className="day-title">
              {day === "unscheduled" ? "Unscheduled" : longDay(day)}
              {day === today && <span className="pill">Today</span>}
            </h2>
            <table className="table">
              <tbody>
                {list.map((a) => (
                  <tr key={a.id}>
                    <td className="nowrap time-col">{formatTime(a.scheduledAt)}</td>
                    <td>
                      <Person name={a.patientName} href={a.patientId ? `/patients/${a.patientId}` : undefined} sub={a.notes || undefined} />
                    </td>
                    <td>{a.treatmentName}</td>
                    <td className="nowrap">{a.doctorName}</td>
                    <td className="num">{formatMoney(a.cost)}</td>
                    <td>
                      <Badge value={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))
      )}
    </>
  );
}
