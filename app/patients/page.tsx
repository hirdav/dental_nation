import type { Metadata } from "next";
import { Badge, Empty, PageHeader, Person, Tabs } from "@/components/ui";
import { getCRM, JOURNEY_STAGES } from "@/lib/crm";
import { formatDate, formatMoney, slug } from "@/lib/format";

export const metadata: Metadata = { title: "Patients" };

type Props = { searchParams: Promise<{ q?: string; status?: string }> };

export default async function PatientsPage({ searchParams }: Props) {
  const { q = "", status = "all" } = await searchParams;
  const crm = await getCRM();
  const query = q.trim().toLowerCase();

  const stageFor = (key: string) => JOURNEY_STAGES.find((s) => slug(s) === key);
  const stage = stageFor(status);
  const rows = crm.patients.filter(
    (p) =>
      (!stage || p.status === stage) &&
      (!query || p.name.toLowerCase().includes(query) || p.phone.replace(/\s/g, "").includes(query.replace(/\s/g, ""))),
  );

  const qs = (s: string) => `/patients?status=${s}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

  return (
    <>
      <PageHeader title={<>Patient<br />Directory</>} subtitle={`${crm.patients.length} patients on record`} />

      <div className="toolbar">
        <Tabs
          current={stage ? status : "all"}
          items={[
            { key: "all", label: "All", href: qs("all"), count: crm.patients.length },
            ...JOURNEY_STAGES.map((s) => ({
              key: slug(s),
              label: s,
              href: qs(slug(s)),
              count: crm.patients.filter((p) => p.status === s).length,
            })),
          ]}
        />
        <form className="search" action="/patients">
          <input type="hidden" name="status" value={stage ? status : "all"} />
          <input type="search" name="q" defaultValue={q} placeholder="Search name or phone" aria-label="Search patients" />
        </form>
      </div>

      <div className="glass table-wrap">
        {rows.length === 0 ? (
          <Empty>No patients match.</Empty>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Phone</th>
                <th>Journey</th>
                <th className="num">Visits</th>
                <th className="num">Billed</th>
                <th>Next appointment</th>
                <th>Registered</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Person name={p.name} href={`/patients/${p.id}`} sub={[p.gender, p.age !== null ? `${p.age} yrs` : ""].filter(Boolean).join(", ")} />
                  </td>
                  <td className="nowrap">{p.phone}</td>
                  <td>
                    <Badge value={p.status} />
                  </td>
                  <td className="num">{p.visits}</td>
                  <td className="num">{formatMoney(p.totalBilled)}</td>
                  <td className="nowrap">{formatDate(p.nextAppointment)}</td>
                  <td className="nowrap muted">{formatDate(p.registeredOn)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
