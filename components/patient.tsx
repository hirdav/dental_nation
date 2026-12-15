import type { ReactNode } from "react";
import { ArrowUpRight, CalendarDays, Clock, MapPin, MessageCircle, Phone, Route, UserRound, Wallet } from "lucide-react";
import type { Patient } from "@/lib/crm";
import { formatDate, formatMoney } from "@/lib/format";
import { Avatar, Badge, Round } from "./ui";

const STAGE_SHORT: Record<string, string> = {
  "New Registration": "New",
  "Appointment Booked": "Booked",
  "Treatment Completed": "Done",
};

const digits = (phone: string) => phone.replace(/[^\d]/g, "");

/** Big avatar card with quick actions, after the reference "profile" card. */
export function ProfileCard({ patient, tag, line, dayHref }: { patient: Patient; tag?: ReactNode; line?: string; dayHref?: string }) {
  const phone = digits(patient.phone);
  return (
    <section className="glass profile-card">
      <div className="profile-tools">
        {tag ? <span className="pill-soft">{tag}</span> : <span />}
        <Round href={`/patients/${patient.id}`} label="Open patient profile">
          <ArrowUpRight size={16} />
        </Round>
      </div>
      <Avatar name={patient.name} size="xl" />
      <h2 className="profile-name">{patient.name}</h2>
      <p className="profile-line">{line ?? [patient.gender, patient.age !== null ? `${patient.age} yrs` : ""].filter(Boolean).join(" · ")}</p>
      <div className="profile-stats">
        <span>
          <strong>{patient.visits}</strong>
          <small>Visits</small>
        </span>
        <span>
          <strong>{formatMoney(patient.totalBilled)}</strong>
          <small>Billed</small>
        </span>
        <span>
          <strong>{STAGE_SHORT[patient.status] ?? patient.status}</strong>
          <small>Stage</small>
        </span>
      </div>
      <div className="action-row">
        {phone && (
          <Round href={`tel:+${phone}`} label={`Call ${patient.name}`}>
            <Phone size={16} />
          </Round>
        )}
        {phone && (
          <Round href={`https://wa.me/${phone}`} label={`WhatsApp ${patient.name}`}>
            <MessageCircle size={16} />
          </Round>
        )}
        {dayHref && (
          <Round href={dayHref} label="Day schedule">
            <CalendarDays size={16} />
          </Round>
        )}
        <Round href={`/patients/${patient.id}`} label="Patient profile" variant="solid">
          <UserRound size={16} />
        </Round>
      </div>
    </section>
  );
}

function Row({ icon, label, children, action }: { icon: ReactNode; label: string; children: ReactNode; action?: ReactNode }) {
  return (
    <li className="info-row">
      <span className="info-icon" aria-hidden>
        {icon}
      </span>
      <span className="info-text">
        <span className="info-label">{label}</span>
        <span className="info-value">{children}</span>
      </span>
      {action}
    </li>
  );
}

export function PatientDetails({ patient }: { patient: Patient }) {
  const [first, ...rest] = patient.name.split(/\s+/);
  const phone = digits(patient.phone);
  return (
    <ul className="info-list">
      <Row icon={<UserRound size={16} />} label="First name">
        {first}
      </Row>
      <Row icon={<UserRound size={16} />} label="Last name">
        {rest.join(" ") || "—"}
      </Row>
      <Row
        icon={<Phone size={16} />}
        label="Phone"
        action={
          phone ? (
            <Round href={`tel:+${phone}`} label="Call" size="sm">
              <Phone size={14} />
            </Round>
          ) : undefined
        }
      >
        {patient.phone || "—"}
      </Row>
      <Row icon={<MapPin size={16} />} label="Address">
        {patient.address || "—"}
      </Row>
      <Row icon={<Route size={16} />} label="Journey">
        <Badge value={patient.status} />
      </Row>
      <Row icon={<Wallet size={16} />} label="Visits · billed">
        {patient.visits} · {formatMoney(patient.totalBilled)}
      </Row>
      <Row icon={<Clock size={16} />} label={patient.nextAppointment ? "Next appointment" : "Last visit"}>
        {formatDate(patient.nextAppointment ?? patient.lastVisit)}
      </Row>
    </ul>
  );
}
