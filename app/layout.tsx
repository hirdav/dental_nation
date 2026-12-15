import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Manrope } from "next/font/google";
import { Bell, CalendarDays, ExternalLink, Inbox, Package, Route, Search, Users } from "lucide-react";
import { Nav } from "@/components/Nav";
import { Round } from "@/components/ui";
import { getCRM } from "@/lib/crm";
import { todayClinicDay } from "@/lib/format";
import "./globals.css";

const sans = Manrope({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Dental Nation CRM", template: "%s · Dental Nation CRM" },
  description: "Patient, appointment and inventory CRM for Dental Nation, backed by Airtable.",
  robots: { index: false, follow: false },
};

// Re-render at most once a minute so "today" and live Airtable data stay current.
export const revalidate = 60;

export const viewport: Viewport = { themeColor: "#e6ecef" };

const AIRTABLE_URL = `https://airtable.com/${process.env.AIRTABLE_BASE_ID || "appGAvkhcutsagtPa"}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const crm = await getCRM();
  const pending = crm.bookingRequests.filter((b) => b.status === "Pending").length;
  const lowStock = crm.medicines.filter((m) => m.stockStatus !== "In stock").length;
  const live = crm.source.mode === "live";
  const today = todayClinicDay();

  return (
    <html lang="en" className={sans.variable}>
      <body>
        <div className="app">
          <header className="topbar">
            <Link href="/" className="brand" aria-label="Dental Nation home">
              <span className="brand-mark" aria-hidden>
                DN
              </span>
              <span className="brand-name">Dental Nation</span>
            </Link>
            <Nav pendingBookings={pending} />
            <div className="topbar-actions">
              {live && (
                <span className="live-pill" title="Reading the Airtable base live">
                  <span className="dot" aria-hidden /> Live
                </span>
              )}
              <Round href={`/appointments?date=${today}`} label="Today's appointments">
                <CalendarDays size={16} />
              </Round>
              <span className="has-dot">
                <Round href="/booking-requests" label={`${pending} pending booking requests`}>
                  <Bell size={16} />
                </Round>
                {pending > 0 && <span className="notify-dot" aria-hidden />}
              </span>
              <span className="avatar avatar-md tone-1 me" title="Front desk" aria-hidden>
                FD
              </span>
            </div>
          </header>

          <aside className="dock" aria-label="Shortcuts">
            <Round href="/patients" label="Search patients" variant="dark">
              <Search size={16} />
            </Round>
            <Round href="/patients" label="Patients" variant="dark">
              <Users size={16} />
            </Round>
            <Round href={`/appointments?date=${today}`} label="Today" variant="dark">
              <CalendarDays size={16} />
            </Round>
            <span className="has-dot">
              <Round href="/booking-requests" label="Booking requests" variant="dark">
                <Inbox size={16} />
              </Round>
              {pending > 0 && <span className="notify-dot" aria-hidden />}
            </span>
            <Round href="/journey" label="Patient journey" variant="dark">
              <Route size={16} />
            </Round>
            <span className="has-dot">
              <Round href="/inventory" label="Inventory" variant="dark">
                <Package size={16} />
              </Round>
              {lowStock > 0 && <span className="notify-dot" aria-hidden />}
            </span>
            <span className="dock-sep" aria-hidden />
            <Round href={AIRTABLE_URL} label="Edit records in Airtable" variant="dark">
              <ExternalLink size={16} />
            </Round>
          </aside>

          <main className="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
