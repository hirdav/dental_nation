import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Empty, PageHeader, Panel } from "@/components/ui";
import { getCRM, JOURNEY_STAGES } from "@/lib/crm";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";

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
      <p className="crumb">
        <Link href="/patients" className="link">
          ← Patients
        </Link>
      </p>
      <PageHeader title={p.name} subtitle={`Registered ${formatDate(p.registeredOn)}`} actions={<Badge value={p.status} />} />

      <ol className="stepper" aria-label="Patient journey">
        {JOURNEY_STAGES.map((s, i) => (
          <li key={s} className={i < stageIndex ? "done" : i === stageIndex ? "current" : ""}>
            <span className="step-dot" aria-hidden>
              {i < stageIndex ? "✓" : i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>

      <div className="grid-2 grid-profile">
        <Panel title="Details">
          <dl className="details">
            <dt>Phone</dt>
            <dd>{p.phone || "—"}</dd>
            <dt>Age</dt>
            <dd>{p.age ?? "—"}</dd>
            <dt>Gender</dt>
            <dd>{p.gender || "—"}</dd>
            <dt>Address</dt>
            <dd>{p.address || "—"}</dd>
            <dt>Visits</dt>
            <dd>{p.visits}</dd>
            <dt>Total billed</dt>
            <dd>{formatMoney(p.totalBilled)}</dd>
            <dt>Notes</dt>
            <dd>{p.notes || "—"}</dd>
          </dl>
        </Panel>

        <Panel title={`Appointments (${appts.length})`}>
          {appts.length === 0 ? (
            <Empty>No appointments yet.</Empty>
          ) : (
            <ul className="timeline">
              {appts.map((a) => (
                <li key={a.id}>
                  <div className="timeline-head">
                    <strong>{a.treatmentName}</strong>
                    <Badge value={a.status} />
                  </div>
                  <div className="muted">
                    {formatDateTime(a.scheduledAt)} · {a.doctorName} · {formatMoney(a.cost)}
                  </div>
                  {a.notes && <div className="timeline-note">{a.notes}</div>}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title={`Prescriptions (${rx.length})`}>
          {rx.length === 0 ? (
            <Empty>No prescriptions.</Empty>
          ) : (
            rx.map((r) => (
              <div key={r.id} className="rx">
                <div className="timeline-head">
                  <strong>{formatDate(r.date)}</strong>
                  <span className="muted">{r.doctorName}</span>
                </div>
                <table className="table table-compact">
                  <tbody>
                    {r.items.map((i, n) => (
                      <tr key={n}>
                        <td>
                          <strong>{i.name}</strong> <span className="muted">{i.dosage}</span>
                          <div className="muted small">{i.instructions}</div>
                        </td>
                        <td className="num nowrap">× {i.quantity ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {r.advice && <div className="timeline-note">Advice: {r.advice}</div>}
              </div>
            ))
          )}
        </Panel>

        <Panel title={`WhatsApp messages (${msgs.length})`}>
          {msgs.length === 0 ? (
            <Empty>No messages.</Empty>
          ) : (
            <ul className="timeline">
              {msgs.map((m) => (
                <li key={m.id}>
                  <div className="timeline-head">
                    <strong>{m.type}</strong>
                    <Badge value={m.status} />
                  </div>
                  <div className="bubble">{m.body}</div>
                  <div className="muted small">{m.sentAt ? formatDateTime(m.sentAt) : "Not sent yet"}</div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
