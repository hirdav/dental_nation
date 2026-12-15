import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { initials, slug } from "@/lib/format";

/** A round, outlined icon button. Renders a link when given href. */
export function Round({
  href,
  label,
  children,
  external,
  size = "md",
  variant,
}: {
  href?: string;
  label: string;
  children: ReactNode;
  external?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "dark" | "light" | "solid";
}) {
  const cls = `round round-${size}${variant ? ` round-${variant}` : ""}`;
  if (!href)
    return (
      <span className={cls} aria-hidden>
        {children}
      </span>
    );
  if (external || /^(tel:|mailto:|https?:)/.test(href))
    return (
      <a className={cls} href={href} aria-label={label} title={label} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
        {children}
      </a>
    );
  return (
    <Link className={cls} href={href} aria-label={label} title={label}>
      {children}
    </Link>
  );
}

export function PageHeader({
  title,
  subtitle,
  back,
  actions,
}: {
  title: ReactNode;
  subtitle?: string;
  back?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="hero">
      <div className="hero-title">
        {back && (
          <Round href={back} label="Back" size="lg">
            <ArrowLeft size={18} />
          </Round>
        )}
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="muted hero-sub">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="hero-actions">{actions}</div>}
    </header>
  );
}

/** Headline figure: icon, value with an optional chip, two-line label. */
export function Kpi({
  icon,
  value,
  chip,
  chipTone = "white",
  label,
  href,
}: {
  icon: ReactNode;
  value: ReactNode;
  chip?: string;
  chipTone?: "yellow" | "blue" | "white";
  label: ReactNode;
  href?: string;
}) {
  const body = (
    <>
      <span className="round round-lg kpi-icon">{icon}</span>
      <span>
        <span className="kpi-value">
          {value}
          {chip && <span className={`chip chip-${chipTone}`}>{chip}</span>}
        </span>
        <span className="kpi-label">{label}</span>
      </span>
    </>
  );
  return href ? (
    <Link href={href} className="kpi kpi-link">
      {body}
    </Link>
  ) : (
    <div className="kpi">{body}</div>
  );
}

/** Colour comes from CSS: .badge-<slug of the value>. */
export function Badge({ value }: { value: string }) {
  if (!value) return <span className="muted">—</span>;
  return <span className={`badge badge-${slug(value)}`}>{value}</span>;
}

const TONES = 6;
function tone(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % TONES;
}

export function Avatar({ name, size = "md" }: { name: string; size?: "xs" | "sm" | "md" | "xl" }) {
  return (
    <span className={`avatar avatar-${size} tone-${tone(name)}`} aria-hidden>
      {initials(name) || "?"}
    </span>
  );
}

export function AvatarStack({ names, size = "sm" }: { names: string[]; size?: "xs" | "sm" }) {
  return (
    <span className="avatar-stack">
      {names.filter(Boolean).map((n, i) => (
        <Avatar key={`${n}-${i}`} name={n} size={size} />
      ))}
    </span>
  );
}

export function Person({ name, href, sub }: { name: string; href?: string; sub?: string }) {
  const inner = (
    <>
      <Avatar name={name} />
      <span className="person-text">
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

/** Segmented control: a grey track with the current option raised. */
export function Tabs({ items, current }: { items: { label: string; href: string; key: string; count?: number }[]; current: string }) {
  return (
    <div className="segmented" role="tablist">
      {items.map((i) => (
        <Link key={i.key} href={i.href} role="tab" aria-selected={i.key === current} className={`segment${i.key === current ? " active" : ""}`}>
          {i.label}
          {i.count !== undefined && <span className="segment-count">{i.count}</span>}
        </Link>
      ))}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

/** Frosted card with a title and round controls on the right. */
export function Panel({
  title,
  href,
  hrefLabel,
  actions,
  children,
  className = "",
}: {
  title: string;
  href?: string;
  hrefLabel?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`glass panel ${className}`}>
      <div className="panel-header">
        <h2>{title}</h2>
        <div className="panel-tools">
          {actions}
          {href && (
            <Round href={href} label={hrefLabel ?? `Open ${title}`}>
              <ArrowUpRight size={16} />
            </Round>
          )}
        </div>
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}
