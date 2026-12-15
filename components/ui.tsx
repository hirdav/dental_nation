import Link from "next/link";
import type { ReactNode } from "react";
import { initials, slug } from "@/lib/format";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

/** Colour comes from CSS: .badge-<slug of the value>. */
export function Badge({ value }: { value: string }) {
  if (!value) return <span className="muted">—</span>;
  return <span className={`badge badge-${slug(value)}`}>{value}</span>;
}

export function Stat({ label, value, hint, href }: { label: string; value: ReactNode; hint?: string; href?: string }) {
  const body = (
    <>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </>
  );
  return href ? (
    <Link href={href} className="card stat stat-link">
      {body}
    </Link>
  ) : (
    <div className="card stat">{body}</div>
  );
}

export function Person({ name, href, sub }: { name: string; href?: string; sub?: string }) {
  const inner = (
    <>
      <span className="avatar" aria-hidden>
        {initials(name)}
      </span>
      <span>
        <span className="person-name">{name}</span>
        {sub && <span className="person-sub">{sub}</span>}
      </span>
    </>
  );
  return href ? (
    <Link href={href} className="person">
      {inner}
    </Link>
  ) : (
    <span className="person">{inner}</span>
  );
}

export function Tabs({ items, current }: { items: { label: string; href: string; key: string; count?: number }[]; current: string }) {
  return (
    <div className="tabs" role="tablist">
      {items.map((i) => (
        <Link key={i.key} href={i.href} role="tab" aria-selected={i.key === current} className={`tab${i.key === current ? " active" : ""}`}>
          {i.label}
          {i.count !== undefined && <span className="tab-count">{i.count}</span>}
        </Link>
      ))}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

export function Panel({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="card panel">
      <div className="panel-header">
        <h2>{title}</h2>
        {actions}
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}
