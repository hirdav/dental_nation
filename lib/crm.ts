import "server-only";
import { cache } from "react";
import { loadTables, type RawRecord, type Source } from "./airtable";

export type JourneyStatus = "New Registration" | "Appointment Booked" | "Treatment Completed";
export const JOURNEY_STAGES: JourneyStatus[] = ["New Registration", "Appointment Booked", "Treatment Completed"];

export type Doctor = { id: string; name: string; specialisation: string; active: boolean };
export type Treatment = { id: string; name: string; defaultPrice: number; recall: string; active: boolean };
export type Patient = {
  id: string;
  name: string;
  phone: string;
  age: number | null;
  gender: string;
  address: string;
  notes: string;
  status: JourneyStatus;
  registeredOn: string | null;
  visits: number;
  totalBilled: number;
  lastVisit: string | null;
  nextAppointment: string | null;
};
export type Appointment = {
  id: string;
  title: string;
  scheduledAt: string | null;
  status: string;
  cost: number;
  notes: string;
  patientId: string | null;
  patientName: string;
  doctorName: string;
  treatmentName: string;
};
export type BookingRequest = {
  id: string;
  name: string;
  phone: string;
  service: string;
  matchedTreatment: string;
  requestedDate: string | null;
  requestedTime: string;
  reason: string;
  source: string;
  status: string;
  submittedAt: string | null;
  patientId: string | null;
};
export type Medicine = {
  id: string;
  name: string;
  dosage: string;
  instructions: string;
  category: string;
  unit: string;
  reorderLevel: number;
  stock: number;
  stockStatus: "In stock" | "Low stock" | "Out of stock";
  active: boolean;
};
export type LedgerEntry = {
  id: string;
  medicineName: string;
  change: number;
  reason: string;
  note: string;
  date: string | null;
};
export type Template = { id: string; name: string; notes: string; treatmentName: string; medicineNames: string[] };
export type PrescriptionItem = { name: string; dosage: string; instructions: string; quantity: number | null };
export type Prescription = {
  id: string;
  date: string | null;
  advice: string;
  patientId: string | null;
  doctorName: string;
  items: PrescriptionItem[];
};
export type Message = {
  id: string;
  type: string;
  body: string;
  status: string;
  sentAt: string | null;
  patientId: string | null;
};

export type CRM = {
  source: Source;
  doctors: Doctor[];
  treatments: Treatment[];
  patients: Patient[];
  appointments: Appointment[];
  bookingRequests: BookingRequest[];
  medicines: Medicine[];
  ledger: LedgerEntry[];
  templates: Template[];
  prescriptions: Prescription[];
  messages: Message[];
};

const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const numOrNull = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const strOrNull = (v: unknown) => (typeof v === "string" && v ? v : null);
const bool = (v: unknown) => v === true;
const links = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const first = (v: unknown) => links(v)[0] ?? null;
// Single selects come back as plain strings from the REST API.
const select = (v: unknown) => (typeof v === "string" ? v : v && typeof v === "object" && "name" in v ? str((v as { name: unknown }).name) : "");

function byId<T extends { id: string }>(items: T[]) {
  return new Map(items.map((i) => [i.id, i]));
}

function build(tables: Record<string, RawRecord[]>, source: Source): CRM {
  const t = (name: string) => tables[name] ?? [];

  const doctors: Doctor[] = t("Doctors").map(({ id, fields: f }) => ({
    id,
    name: str(f["Name"]),
    specialisation: str(f["Specialisation"]),
    active: bool(f["Active"]),
  }));
  const treatments: Treatment[] = t("Treatment Types").map(({ id, fields: f }) => ({
    id,
    name: str(f["Name"]),
    defaultPrice: num(f["Default Price"]),
    recall: str(f["Default Recall Interval"]),
    active: bool(f["Active"]),
  }));
  const doctorMap = byId(doctors);
  const treatmentMap = byId(treatments);
  const patientNames = new Map(t("Patients").map((r) => [r.id, str(r.fields["Full Name"])]));

  const appointments: Appointment[] = t("Appointments")
    .map(({ id, fields: f }) => {
      const patientId = first(f["Patient"]);
      return {
        id,
        title: str(f["Appointment"]),
        scheduledAt: strOrNull(f["Scheduled At"]),
        status: select(f["Status"]) || "Booked",
        cost: num(f["Cost"]),
        notes: str(f["Notes"]),
        patientId,
        patientName: (patientId && patientNames.get(patientId)) || "—",
        doctorName: doctorMap.get(first(f["Doctor"]) ?? "")?.name ?? "—",
        treatmentName: treatmentMap.get(first(f["Treatment Type"]) ?? "")?.name ?? "—",
      };
    })
    .sort((a, b) => (a.scheduledAt ?? "").localeCompare(b.scheduledAt ?? ""));

  const now = new Date().toISOString();
  const patients: Patient[] = t("Patients")
    .map(({ id, fields: f }) => {
      const mine = appointments.filter((a) => a.patientId === id);
      const completed = mine.filter((a) => a.status === "Completed");
      const upcoming = mine.filter((a) => a.status === "Booked" && (a.scheduledAt ?? "") >= now);
      return {
        id,
        name: str(f["Full Name"]),
        phone: str(f["Phone"]),
        age: numOrNull(f["Age"]),
        gender: select(f["Gender"]),
        address: str(f["Address"]),
        notes: str(f["Notes"]),
        status: (select(f["Journey Status"]) || "New Registration") as JourneyStatus,
        registeredOn: strOrNull(f["Registered On"]),
        visits: mine.length,
        totalBilled: completed.reduce((s, a) => s + a.cost, 0),
        lastVisit: completed.at(-1)?.scheduledAt ?? null,
        nextAppointment: upcoming[0]?.scheduledAt ?? null,
      };
    })
    .sort((a, b) => (b.registeredOn ?? "").localeCompare(a.registeredOn ?? ""));

  const bookingRequests: BookingRequest[] = t("Booking Requests")
    .map(({ id, fields: f }) => ({
      id,
      name: str(f["Full Name"]),
      phone: str(f["Phone"]),
      service: str(f["Service Requested"]),
      matchedTreatment: treatmentMap.get(first(f["Matched Treatment"]) ?? "")?.name ?? "",
      requestedDate: strOrNull(f["Requested Date"]),
      requestedTime: str(f["Requested Time"]),
      reason: str(f["Reason"]),
      source: select(f["Source"]),
      status: select(f["Status"]) || "Pending",
      submittedAt: strOrNull(f["Submitted At"]),
      patientId: first(f["Patient"]),
    }))
    .sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""));

  const medicineNames = new Map(t("Medicines").map((r) => [r.id, str(r.fields["Name"])]));
  const ledgerRaw = t("Stock Ledger");
  const stockByMedicine = new Map<string, number>();
  for (const { fields: f } of ledgerRaw) {
    const m = first(f["Medicine"]);
    if (m) stockByMedicine.set(m, (stockByMedicine.get(m) ?? 0) + num(f["Quantity Change"]));
  }
  const medicines: Medicine[] = t("Medicines")
    .map(({ id, fields: f }) => {
      const stock = stockByMedicine.get(id) ?? 0;
      const reorderLevel = num(f["Reorder Level"]);
      return {
        id,
        name: str(f["Name"]),
        dosage: str(f["Dosage"]),
        instructions: str(f["Instructions"]),
        category: select(f["Category"]),
        unit: str(f["Unit"]) || "units",
        reorderLevel,
        stock,
        stockStatus: (stock <= 0 ? "Out of stock" : stock <= reorderLevel ? "Low stock" : "In stock") as Medicine["stockStatus"],
        active: bool(f["Active"]),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const ledger: LedgerEntry[] = ledgerRaw
    .map(({ id, fields: f }) => ({
      id,
      medicineName: medicineNames.get(first(f["Medicine"]) ?? "") ?? "—",
      change: num(f["Quantity Change"]),
      reason: select(f["Reason"]),
      note: str(f["Note"]),
      date: strOrNull(f["Date"]),
    }))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

  const templates: Template[] = t("Prescription Templates").map(({ id, fields: f }) => ({
    id,
    name: str(f["Template Name"]),
    notes: str(f["Notes"]),
    treatmentName: treatmentMap.get(first(f["Treatment Type"]) ?? "")?.name ?? "General",
    medicineNames: links(f["Medicines"]).map((m) => medicineNames.get(m) ?? "—"),
  }));

  const itemsByRx = new Map<string, PrescriptionItem[]>();
  for (const { fields: f } of t("Prescription Items")) {
    const rx = first(f["Prescription"]);
    if (!rx) continue;
    const list = itemsByRx.get(rx) ?? [];
    list.push({
      name: str(f["Item"]),
      dosage: str(f["Dosage"]),
      instructions: str(f["Instructions"]),
      quantity: numOrNull(f["Quantity"]),
    });
    itemsByRx.set(rx, list);
  }
  const prescriptions: Prescription[] = t("Prescriptions")
    .map(({ id, fields: f }) => ({
      id,
      date: strOrNull(f["Date"]),
      advice: str(f["Advice"]),
      patientId: first(f["Patient"]),
      doctorName: doctorMap.get(first(f["Prescribed By"]) ?? "")?.name ?? "—",
      items: itemsByRx.get(id) ?? [],
    }))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

  const messages: Message[] = t("Message Log")
    .map(({ id, fields: f }) => ({
      id,
      type: select(f["Message Type"]),
      body: str(f["Body Preview"]),
      status: select(f["Status"]) || "Queued",
      sentAt: strOrNull(f["Sent At"]),
      patientId: first(f["Patient"]),
    }))
    .sort((a, b) => (b.sentAt ?? "9999").localeCompare(a.sentAt ?? "9999"));

  return {
    source,
    doctors,
    treatments,
    patients,
    appointments,
    bookingRequests,
    medicines,
    ledger,
    templates,
    prescriptions,
    messages,
  };
}

/** One Airtable read per request, shared by every component that asks for it. */
export const getCRM = cache(async (): Promise<CRM> => {
  const { tables, source } = await loadTables();
  return build(tables, source);
});
