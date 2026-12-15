import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Appointment } from "@/lib/crm";
import { clinicDay, formatMoney, formatShortDate, formatTime, todayClinicDay } from "@/lib/format";
import { AvatarStack } from "./ui";

/** Tile colour carries meaning: today, upcoming, done, missed, cancelled. */
export function tileTone(a: Appointment, today = todayClinicDay()) {
  const day = a.scheduledAt ? clinicDay(a.scheduledAt) : "";
  if (a.status === "Booked") return day === today ? "yellow" : day > today ? "blue" : "white";
  if (a.status === "Completed") return "teal";
  if (a.status === "No Show") return "black";
  return "white";
}

function caption(a: Appointment, today: string) {
  const day = a.scheduledAt ? clinicDay(a.scheduledAt) : "";
  const when = day === today ? "Today" : formatShortDate(a.scheduledAt);
  return a.status === "Booked" ? `${when} · ${formatTime(a.scheduledAt)}` : `${when} · ${a.status}`;
}

export function AppointmentTile({ a, showPatient = true }: { a: Appointment; showPatient?: boolean }) {
  const today = todayClinicDay();
  const tone = tileTone(a, today);
  const href = a.patientId ? `/patients/${a.patientId}` : "/appointments";
  return (
    <Link href={href} className={`tile tile-${tone}`}>
      <span className="tile-top">
        <span>
          <span className="tile-date">{caption(a, today)}</span>
          <span className="tile-title">{a.treatmentName}</span>
          <span className="tile-sub">{showPatient ? a.patientName : a.doctorName}</span>
        </span>
        <span className="tile-arrow" aria-hidden>
          <ArrowUpRight size={16} />
        </span>
      </span>
      <span className="tile-foot">
        <span className="tile-amount">{formatMoney(a.cost)}</span>
        <AvatarStack names={showPatient ? [a.patientName, a.doctorName.replace(/^Dr\.?\s*/, "")] : [a.doctorName.replace(/^Dr\.?\s*/, "")]} />
      </span>
    </Link>
  );
}
