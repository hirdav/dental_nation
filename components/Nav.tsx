"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Dashboard", icon: "▦" },
  { href: "/patients", label: "Patients", icon: "☺" },
  { href: "/appointments", label: "Appointments", icon: "◷" },
  { href: "/booking-requests", label: "Booking Requests", icon: "✉" },
  { href: "/journey", label: "Patient Journey", icon: "➜" },
  { href: "/inventory", label: "Inventory", icon: "▤" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Nav({ pendingBookings }: { pendingBookings: number }) {
  const pathname = usePathname();
  return (
    <nav className="nav" aria-label="Main">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className={`nav-link${isActive(pathname, l.href) ? " active" : ""}`}>
          <span className="nav-icon" aria-hidden>
            {l.icon}
          </span>
          <span className="nav-label">{l.label}</span>
          {l.href === "/booking-requests" && pendingBookings > 0 && <span className="nav-count">{pendingBookings}</span>}
        </Link>
      ))}
    </nav>
  );
}
