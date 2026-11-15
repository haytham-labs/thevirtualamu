import type { ReactNode } from "react";

/**
 * Small, unopinionated primitives shared across screens.
 * Styling comes from the semantic classes in `apps/web/app/globals.css`,
 * so this package stays dependency-free (no Tailwind, no CSS-in-JS).
 */

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "student" | "alumni" | "faculty" | "staff" | "affiliate" | "gold" | "live" | "verified";
  className?: string;
}) {
  return (
    <span className={cn("badge", `badge-${tone}`, className)}>{children}</span>
  );
}

export function Card({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "article" | "section" | "li";
}) {
  return <Tag className={cn("card", className)}>{children}</Tag>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 className="section-title">{title}</h2>
        {description ? <p className="section-description">{description}</p> : null}
      </div>
      {action ? <div className="section-action">{action}</div> : null}
    </div>
  );
}

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = "gold",
}: {
  value: number;
  max?: number;
  label?: string;
  tone?: "gold" | "green" | "plum";
}) {
  const ratio = max <= 0 ? 0 : Math.min(1, Math.max(0, value / max));
  return (
    <div className="progress-wrap">
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={Math.round(ratio * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progress"}
      >
        <div
          className={cn("progress-fill", `progress-${tone}`)}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      {label ? <span className="progress-label">{label}</span> : null}
    </div>
  );
}

export function Stat({
  value,
  label,
  hint,
}: {
  value: string;
  label: string;
  hint?: string;
}) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
      {hint ? <span className="stat-hint">{hint}</span> : null}
    </div>
  );
}

export function EmptyState({
  glyph = "◎",
  title,
  description,
  action,
}: {
  glyph?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-glyph" aria-hidden>
        {glyph}
      </span>
      <p className="empty-title">{title}</p>
      <p className="empty-description">{description}</p>
      {action}
    </div>
  );
}

export function Divider({ label }: { label?: string }) {
  return (
    <div className="divider" role="separator">
      {label ? <span>{label}</span> : null}
    </div>
  );
}
