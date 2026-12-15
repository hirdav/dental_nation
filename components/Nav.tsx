"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/patients", label: "Patients" },
  { href: "/appointments", label: "Appointments" },
  { href: "/booking-requests", label: "Bookings" },
  { href: "/journey", label: "Journey" },
  { href: "/inventory", label: "Inventory" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Nav({ pendingBookings }: { pendingBookings: number }) {
  const pathname = usePathname();
  return (
    <nav className="topnav" aria-label="Main">
      {LINKS.map((l) => {
        const active = isActive(pathname, l.href);
        return (
          <Link key={l.href} href={l.href} className={`topnav-link${active ? " active" : ""}`} aria-current={active ? "page" : undefined}>
            {l.label}
            {l.href === "/booking-requests" && pendingBookings > 0 && <span className="topnav-count">{pendingBookings}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
