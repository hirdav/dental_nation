import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarCheck, ChartColumn, UserRound } from "lucide-react";
import { PatientDetails, ProfileCard } from "@/components/patient";
import { AppointmentTile } from "@/components/tiles";
import { AvatarStack, Badge, Empty, Kpi, PageHeader, Panel, Round } from "@/components/ui";
import { getCRM } from "@/lib/crm";
import {
  addDays,
  clinicDay,
  dayOf,
  formatMoney,
  formatShortDate,
  formatTime,
  monthName,
  shiftMonth,
  todayClinicDay,
} from "@/lib/format";

type Props = { searchParams: Promise<{ month?: string }> };

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function DashboardPage({ searchParams }: Props) {
  const { month } = await searchParams;
  const crm = await getCRM();
  const today = todayClinicDay();
  const nowIso = new Date().toISOString();
  const thisMonth = today.slice(0, 7);
  const viewMonth = month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : thisMonth;

  const appts = crm.appointments.filter((a) => a.scheduledAt);
  const dayOfAppt = (a: (typeof appts)[number]) => clinicDay(a.scheduledAt as string);

  // Headline figures
  const completed = appts.filter((a) => a.status === "Completed");
  const billedIn = (m: string) => completed.filter((a) => dayOfAppt(a).startsWith(m));
  const billedNow = billedIn(thisMonth);
  const billedTotal = billedNow.reduce((s, a) => s + a.cost, 0);
  const billedPrev = billedIn(shiftMonth(thisMonth, -1)).reduce((s, a) => s + a.cost, 0);
  const change = billedPrev > 0 ? Math.round(((billedTotal - billedPrev) / billedPrev) * 100) : null;

  const weekAgo = addDays(today, -6);
  const registered = crm.patients.filter((p) => p.registeredOn).map((p) => dayOf(p.registeredOn as string));
  const newThisWeek = registered.filter((d) => d >= weekAgo && d <= today).length;
  const newToday = registered.filter((d) => d === today).length;

  const weekEnd = addDays(today, 6);
  const live = appts.filter((a) => a.status !== "Cancelled");
  const thisWeek = live.filter((a) => dayOfAppt(a) >= today && dayOfAppt(a) <= weekEnd).length;
  const todays = live.filter((a) => dayOfAppt(a) === today);

  // Visit tiles: the next three bookings, then the three latest visits.
  const upcoming = appts.filter((a) => a.status === "Booked" && (a.scheduledAt as string) >= nowIso);
  const recent = appts.filter((a) => (a.status === "Completed" || a.status === "No Show") && (a.scheduledAt as string) < nowIso).reverse();
  const tiles = [...upcoming.slice(0, 3), ...recent.slice(0, 6 - Math.min(3, upcoming.length))].slice(0, 6);

  // Spotlight: the next patient in the chair.
  const next = upcoming[0];
  const spotlight = (next && crm.patients.find((p) => p.id === next.patientId)) || crm.patients[0];
  const nextDay = next ? dayOfAppt(next) : undefined;

  // Month calendar
  const [y, m] = viewMonth.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const byDay = new Map<string, typeof appts>();
  for (const a of live) {
    const d = dayOfAppt(a);
    if (d.startsWith(viewMonth)) byDay.set(d, [...(byDay.get(d) ?? []), a]);
  }

  // Funnel: every patient registers; some book; some finish treatment.
  const total = crm.patients.length;
  const reachedBooking = crm.patients.filter((p) => p.status !== "New Registration").length;
  const finished = crm.patients.filter((p) => p.status === "Treatment Completed").length;
  const pct = (n: number) => (total ? `${Math.round((n / total) * 100)}%` : "0%");
  const allBilled = completed.reduce((s, a) => s + a.cost, 0);

  const pending = crm.bookingRequests.filter((b) => b.status === "Pending");
  const stock = crm.medicines.filter((x) => x.stockStatus !== "In stock");

  return (
    <>
      <PageHeader
        title={
          <>
            Clinic
            <br />
            Overview
          </>
        }
        actions={
          <div className="kpis">
            <Kpi
              icon={<ChartColumn size={18} />}
              value={formatMoney(billedTotal)}
              chip={change !== null ? `${change >= 0 ? "+" : ""}${change}% month` : undefined}
              chipTone="yellow"
              label={
                <>
                  Billed from {billedNow.length} visit{billedNow.length === 1 ? "" : "s"}
                  <br />
                  this month
                </>
              }
            />
            <Kpi
              icon={<UserRound size={18} />}
              value={newThisWeek}
              chip={newToday ? `+${newToday} today` : undefined}
              chipTone="blue"
              href="/patients?status=new-registration"
              label={
                <>
                  New patients
                  <br />
                  this week
                </>
              }
            />
            <Kpi
              icon={<CalendarCheck size={18} />}
              value={thisWeek}
              chip={`${todays.length} today`}
              href={`/appointments?date=${today}`}
              label={
                <>
                  Appointments
                  <br />
                  next 7 days
                </>
              }
            />
          </div>
        }
      />

      <div className="dash">
        <Panel title="Visits" href="/appointments" hrefLabel="All appointments" className="span-2">
          {tiles.length === 0 ? (
            <Empty>No visits yet.</Empty>
          ) : (
            <div className="tile-grid">
              {tiles.map((a) => (
                <AppointmentTile key={a.id} a={a} />
              ))}
            </div>
          )}
        </Panel>

        {spotlight && (
          <ProfileCard
            patient={spotlight}
            tag={next ? (nextDay === today ? "Next in chair" : `Next · ${formatShortDate(next.scheduledAt)}`) : "Latest patient"}
            line={next ? `${next.treatmentName} · ${formatTime(next.scheduledAt)} with ${next.doctorName}` : undefined}
            dayHref={nextDay ? `/appointments?date=${nextDay}` : undefined}
          />
        )}

        <Panel
          title="Schedule"
          href={`/appointments?date=${today}`}
          hrefLabel="Today's appointments"
          className="schedule"
        >
          <div className="month-bar">
            <Round href={`/?month=${shiftMonth(viewMonth, -1)}`} label="Previous month">
              <ArrowLeft size={16} />
            </Round>
            <Round href={`/?month=${shiftMonth(viewMonth, 1)}`} label="Next month">
              <ArrowRight size={16} />
            </Round>
            <span className="month-name">
              {monthName(viewMonth)} <span className="muted">{y}</span>
            </span>
            {viewMonth !== thisMonth && (
              <Link className="link small" href="/">
                Today
              </Link>
            )}
          </div>
          <div className="calendar">
            {WEEKDAYS.map((d) => (
              <span key={d} className="cal-weekday">
                {d}
              </span>
            ))}
            {Array.from({ length: lead }, (_, i) => (
              <span key={`lead-${i}`} className="cal-cell cal-blank" />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = `${viewMonth}-${String(i + 1).padStart(2, "0")}`;
              const list = byDay.get(day) ?? [];
              const state =
                day === today
                  ? "today"
                  : list.some((a) => a.status === "Booked")
                    ? "booked"
                    : list.some((a) => a.status === "Completed")
                      ? "done"
                      : list.length
                        ? "missed"
                        : "";
              return (
                <Link
                  key={day}
                  href={`/appointments?date=${day}`}
                  className={`cal-cell${state ? ` cal-${state}` : ""}`}
                  aria-label={`${day}: ${list.length} appointment${list.length === 1 ? "" : "s"}`}
                >
                  {list.length > 0 && <AvatarStack names={list.slice(0, 2).map((a) => a.patientName)} size="xs" />}
                  <span className="cal-day">{i + 1}</span>
                </Link>
              );
            })}
          </div>
        </Panel>

        <Panel title="Patient Funnel" href="/journey" hrefLabel="Journey board">
          <div className="funnel-total">
            <span className="funnel-amount">{formatMoney(allBilled)}</span>
            <span className="muted small">Total billed</span>
          </div>
          <div className="funnel">
            {[
              { label: "Registered", n: total, key: "all", width: 100 },
              { label: "Booked an appointment", n: reachedBooking, key: "appointment-booked", width: 84 },
              { label: "Treatment completed", n: finished, key: "treatment-completed", width: 68 },
            ].map((s) => (
              <Link key={s.key} href={`/patients?status=${s.key}`} className="funnel-step" style={{ width: `${s.width}%` }}>
                <span>
                  <span className="funnel-label">{s.label}</span>
                  <span className="funnel-value">{s.n} patients</span>
                </span>
                <span className="round round-sm funnel-pct">{pct(s.n)}</span>
              </Link>
            ))}
          </div>
        </Panel>

        {spotlight && (
          <Panel title="Patient Details" href={`/patients/${spotlight.id}`} hrefLabel="Open profile">
            <PatientDetails patient={spotlight} />
          </Panel>
        )}

        <Panel title="Booking Requests" href="/booking-requests" hrefLabel="Review requests" className="span-2">
          {pending.length === 0 ? (
            <Empty>Nothing waiting for review.</Empty>
          ) : (
            <div className="mini-grid">
              {pending.map((b) => (
                <Link key={b.id} href="/booking-requests" className="mini-card">
                  <span className="mini-head">
                    <span className="person-name">{b.name}</span>
                    <Badge value={b.source} />
                  </span>
                  <span className="mini-title">{b.service}</span>
                  <span className="muted small">
                    Wants {formatShortDate(b.requestedDate)}, {b.requestedTime}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Stock Alerts" href="/inventory" hrefLabel="Inventory">
          {stock.length === 0 ? (
            <Empty>All medicines in stock.</Empty>
          ) : (
            <ul className="info-list">
              {stock.map((x) => (
                <li key={x.id} className="info-row">
                  <span className="info-text">
                    <span className="info-label">
                      {x.category} · reorder at {x.reorderLevel}
                    </span>
                    <span className="info-value">{x.name}</span>
                  </span>
                  <span className="stock-figure">
                    <strong>{x.stock}</strong> <span className="muted small">{x.unit}</span>
                    <Badge value={x.stockStatus} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
