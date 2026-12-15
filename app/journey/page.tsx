import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { getCRM, JOURNEY_STAGES } from "@/lib/crm";
import { formatDate, initials, slug } from "@/lib/format";

export const metadata: Metadata = { title: "Patient Journey" };

export default async function JourneyPage() {
  const crm = await getCRM();

  return (
    <>
      <PageHeader title="Patient Journey" subtitle="Every patient, grouped by where they stand" />
      <div className="board">
        {JOURNEY_STAGES.map((stage) => {
          const list = crm.patients.filter((p) => p.status === stage);
          return (
            <section key={stage} className={`column column-${slug(stage)}`}>
              <h2 className="column-title">
                {stage}
                <span className="tab-count">{list.length}</span>
              </h2>
              {list.length === 0 && <div className="empty">No patients in this stage.</div>}
              {list.map((p) => (
                <Link key={p.id} href={`/patients/${p.id}`} className="card kcard">
                  <span className="avatar" aria-hidden>
                    {initials(p.name)}
                  </span>
                  <span className="kcard-body">
                    <span className="person-name">{p.name}</span>
                    <span className="person-sub">{p.phone}</span>
                    <span className="person-sub">
                      {p.nextAppointment
                        ? `Next: ${formatDate(p.nextAppointment)}`
                        : p.lastVisit
                          ? `Last visit: ${formatDate(p.lastVisit)}`
                          : `Registered ${formatDate(p.registeredOn)}`}
                    </span>
                  </span>
                </Link>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
