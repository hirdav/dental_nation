import "server-only";
import snapshot from "@/data/snapshot.json";

export type RawRecord = { id: string; fields: Record<string, unknown> };
export type RawTables = Record<string, RawRecord[]>;
export type Source = { mode: "live" | "snapshot"; reason?: string };

const TABLES = [
  "Patients",
  "Doctors",
  "Treatment Types",
  "Appointments",
  "Booking Requests",
  "Medicines",
  "Stock Ledger",
  "Prescription Templates",
  "Prescriptions",
  "Prescription Items",
  "Message Log",
] as const;

const DEFAULT_BASE_ID = "appGAvkhcutsagtPa";
// How long a live read is cached before Airtable is queried again.
export const REVALIDATE_SECONDS = 60;

async function fetchTable(baseId: string, token: string, table: string): Promise<RawRecord[]> {
  const records: RawRecord[] = [];
  let offset: string | undefined;
  do {
    const url = new URL(`https://api.airtable.com/v0/${baseId}/${encodeURIComponent(table)}`);
    url.searchParams.set("pageSize", "100");
    if (offset) url.searchParams.set("offset", offset);
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: REVALIDATE_SECONDS, tags: ["airtable"] },
    });
    if (!res.ok) {
      throw new Error(`Airtable ${res.status} on "${table}"`);
    }
    const body = (await res.json()) as { records: RawRecord[]; offset?: string };
    records.push(...body.records.map((r) => ({ id: r.id, fields: r.fields ?? {} })));
    offset = body.offset;
  } while (offset);
  return records;
}

/**
 * Reads every CRM table from Airtable when AIRTABLE_TOKEN is set.
 * Falls back to the bundled snapshot when there is no token or Airtable fails,
 * so the demo always renders.
 */
export async function loadTables(): Promise<{ tables: RawTables; source: Source }> {
  const token = process.env.AIRTABLE_TOKEN?.trim();
  const baseId = process.env.AIRTABLE_BASE_ID?.trim() || DEFAULT_BASE_ID;

  if (!token) {
    return { tables: snapshot as RawTables, source: { mode: "snapshot", reason: "No Airtable token configured" } };
  }

  try {
    const entries = await Promise.all(TABLES.map(async (t) => [t, await fetchTable(baseId, token, t)] as const));
    return { tables: Object.fromEntries(entries), source: { mode: "live" } };
  } catch (err) {
    console.error("Airtable read failed, serving snapshot:", err);
    return {
      tables: snapshot as RawTables,
      source: { mode: "snapshot", reason: err instanceof Error ? err.message : "Airtable unavailable" },
    };
  }
}
