import type { Metadata } from "next";
import { Badge, PageHeader, Tabs } from "@/components/ui";
import { getCRM } from "@/lib/crm";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Inventory" };

type Props = { searchParams: Promise<{ tab?: string }> };

export default async function InventoryPage({ searchParams }: Props) {
  const { tab = "medicines" } = await searchParams;
  const crm = await getCRM();
  const current = ["medicines", "ledger", "templates"].includes(tab) ? tab : "medicines";
  const low = crm.medicines.filter((m) => m.stockStatus !== "In stock").length;

  return (
    <>
      <PageHeader title={<>Clinic<br />Inventory</>} subtitle={low ? `${low} medicine${low === 1 ? "" : "s"} need restocking` : "All medicines in stock"} />
      <Tabs
        current={current}
        items={[
          { key: "medicines", label: "Medicines", href: "/inventory?tab=medicines", count: crm.medicines.length },
          { key: "ledger", label: "Stock ledger", href: "/inventory?tab=ledger", count: crm.ledger.length },
          { key: "templates", label: "Prescription templates", href: "/inventory?tab=templates", count: crm.templates.length },
        ]}
      />

      <div className="glass table-wrap">
        {current === "medicines" && (
          <table className="table">
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Category</th>
                <th className="num">In stock</th>
                <th className="num">Reorder at</th>
                <th>Status</th>
                <th>Default instructions</th>
              </tr>
            </thead>
            <tbody>
              {crm.medicines.map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.name}</strong> <span className="muted">{m.dosage}</span>
                  </td>
                  <td>{m.category}</td>
                  <td className="num">
                    {m.stock} <span className="muted small">{m.unit}</span>
                  </td>
                  <td className="num">{m.reorderLevel}</td>
                  <td>
                    <Badge value={m.stockStatus} />
                  </td>
                  <td className="muted small">{m.instructions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {current === "ledger" && (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Medicine</th>
                <th className="num">Change</th>
                <th>Reason</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {crm.ledger.map((l) => (
                <tr key={l.id}>
                  <td className="nowrap">{formatDate(l.date)}</td>
                  <td>{l.medicineName}</td>
                  <td className={`num ${l.change < 0 ? "neg" : "pos"}`}>{l.change > 0 ? `+${l.change}` : l.change}</td>
                  <td>
                    <Badge value={l.reason} />
                  </td>
                  <td className="muted">{l.note || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {current === "templates" && (
          <table className="table">
            <thead>
              <tr>
                <th>Template</th>
                <th>Treatment</th>
                <th>Medicines</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {crm.templates.map((t) => (
                <tr key={t.id}>
                  <td>
                    <strong>{t.name}</strong>
                  </td>
                  <td>{t.treatmentName}</td>
                  <td>
                    <div className="chips">
                      {t.medicineNames.map((m) => (
                        <span key={m} className="chip chip-static">
                          {m}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="muted">{t.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
