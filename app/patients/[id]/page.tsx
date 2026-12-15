import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarCheck, Pill, Wallet } from "lucide-react";
import { PatientDetails, ProfileCard } from "@/components/patient";
import { AppointmentTile } from "@/components/tiles";
import { Badge, Empty, Kpi, PageHeader, Panel } from "@/components/ui";
import { getCRM, JOURNEY_STAGES } from "@/lib/crm";
import { formatDate, formatDateTime, formatMoney, formatShortDate } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const crm = await getCRM();
  return { title: crm.patients.find((p) => p.id === id)?.name ?? "Patient" };
}

export default async function PatientPage({ params }: Props) {
  const { id } = await params;
  const crm = await getCRM();
  const p = crm.patients.find((x) => x.id === id);
  if (!p) notFound();

  const appts = crm.appointments.filter((a) => a.patientId === id).reverse();
  const rx = crm.prescriptions.filter((r) => r.patientId === id);
  const msgs = crm.messages.filter((m) => m.patientId === id);
  const stageIndex = JOURNEY_STAGES.indexOf(p.status);

  return (
    <>
      <PageHeader
        back="/patients"
        title={
          <>
            Patient
            <br />
            Information
          </>
        }
        actions={
          <div className="kpis">
            <Kpi
              icon={<Wallet size={18} />}
              value={formatMoney(p.totalBilled)}
              label={
                <>
                  Billed across
                  <br />
                  {p.visits} visit{p.visits === 1 ? "" : "s"}
                </>
              }
            />
            <Kpi
              icon={<CalendarCheck size={18} />}
              value={p.nextAppointment ? formatShortDate(p.nextAppointment) : "—"}
              chip={p.nextAppointment ? "booked" : undefined}
              chipTone="blue"
              label={
                <>
                  Next
                  <br />
                  appointment
                </>
              }
            />
            <Kpi
              icon={<Pill size={18} />}
              value={rx.length}
              label={
                <>
                  Prescriptions
                  <br />
                  on file
                </>
              }
            />
          </div>
        }
      />

      <div className="dash">
        <Panel title="Appointment History" className="span-2">
          {appts.length === 0 ? (
            <Empty>No appointments yet. Book one in Airtable and it appears here.</Empty>
          ) : (
            <div className="tile-grid">
              {appts.map((a) => (
                <AppointmentTile key={a.id} a={a} showPatient={false} />
              ))}
            </div>
          )}
        </Panel>

        <ProfileCard patient={p} tag={`Registered ${formatShortDate(p.registeredOn)}`} />

        <Panel title="Prescriptions">
          {rx.length === 0 ? (
            <Empty>No prescriptions.</Empty>
          ) : (
            rx.map((r) => (
              <div key={r.id} className="rx">
                <div className="row-between">
                  <strong>{formatDate(r.date)}</strong>
                  <span className="muted small">{r.doctorName}</span>
                </div>
                <ul className="rx-items">
                  {r.items.map((i, n) => (
                    <li key={n}>
                      <span>
                        <strong>{i.name}</strong> <span className="muted">{i.dosage}</span>
                        <span className="muted small block">{i.instructions}</span>
                      </span>
                      <span className="chip chip-white">× {i.quantity ?? "—"}</span>
                    </li>
                  ))}
                </ul>
                {r.advice && <div className="note">Advice: {r.advice}</div>}
              </div>
            ))
          )}
        </Panel>

        <Panel title="WhatsApp Messages">
          {msgs.length === 0 ? (
            <Empty>No messages.</Empty>
          ) : (
            <ul className="msg-list">
              {msgs.map((m) => (
                <li key={m.id}>
                  <div className="row-between">
                    <strong className="small">{m.type}</strong>
                    <Badge value={m.status} />
                  </div>
                  <div className="bubble">{m.body}</div>
                  <div className="muted small">{m.sentAt ? formatDateTime(m.sentAt) : "Not sent yet"}</div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Detailed Information">
          <ol className="steps" aria-label="Patient journey">
            {JOURNEY_STAGES.map((s, i) => (
              <li key={s} className={i < stageIndex ? "done" : i === stageIndex ? "current" : ""} title={s}>
                <span className="step-bar" />
                <span className="step-label">{s}</span>
              </li>
            ))}
          </ol>
          <PatientDetails patient={p} />
          {p.notes && <div className="note">{p.notes}</div>}
        </Panel>
      </div>
    </>
  );
}
