import type { Metadata, Viewport } from "next";
import { Nav } from "@/components/Nav";
import { getCRM } from "@/lib/crm";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Dental Nation CRM", template: "%s · Dental Nation CRM" },
  description: "Patient, appointment and inventory CRM demo for Dental Nation, backed by Airtable.",
  robots: { index: false, follow: false },
};

// Re-render at most once a minute so "today" and live Airtable data stay current.
export const revalidate = 60;

export const viewport: Viewport = { themeColor: "#0f766e" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const crm = await getCRM();
  const pending = crm.bookingRequests.filter((b) => b.status === "Pending").length;
  const live = crm.source.mode === "live";

  return (
    <html lang="en">
      <body>
        <div className="shell">
          <aside className="sidebar">
            <div className="brand">
              <span className="brand-mark" aria-hidden>
                DN
              </span>
              <span>
                <span className="brand-name">Dental Nation</span>
                <span className="brand-sub">Clinic CRM</span>
              </span>
            </div>
            <Nav pendingBookings={pending} />
            {live && (
              <div className="source">
                <span className="dot dot-live" aria-hidden />
                Live from Airtable
              </div>
            )}
          </aside>
          <main className="main">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
