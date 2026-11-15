/**
 * Formatting helpers.
 *
 * Every campus-facing date is printed in IST — the campus clock — so a reunion
 * announcement reads the same in Aligarh, Dubai and Toronto. That also keeps
 * server-rendered markup deterministic (no viewer-locale drift).
 */

const IST = "Asia/Kolkata";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST,
  weekday: "short",
  day: "numeric",
  month: "short",
});

const longDateFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST,
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST,
  day: "numeric",
  month: "short",
});

const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export function formatLongDate(iso: string): string {
  return longDateFormatter.format(new Date(iso));
}

export function formatShortDate(iso: string): string {
  return shortDateFormatter.format(new Date(iso));
}

export function formatTime(iso: string): string {
  return `${timeFormatter.format(new Date(iso))} IST`;
}

/** "Fri, 20 Nov · 6:00 pm IST" */
export function formatEventWhen(startsAt: string, endsAt?: string): string {
  const start = `${formatDate(startsAt)} · ${formatTime(startsAt)}`;
  if (!endsAt) return start;
  return `${start} – ${timeFormatter.format(new Date(endsAt))}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("en-IN");
}

export function formatXp(value: number): string {
  return `${formatNumber(value)} XP`;
}

/** ₹4.8L / ₹1.2Cr — Indian compact currency, used on the fundraising board. */
export function formatInrCompact(value: number): string {
  if (value >= 10_000_000) return `₹${(value / 10_000_000).toFixed(1)}Cr`;
  if (value >= 100_000) return `₹${(value / 100_000).toFixed(1)}L`;
  if (value >= 1_000) return `₹${(value / 1_000).toFixed(0)}k`;
  return `₹${value}`;
}

/** Google Calendar "add event" link — no auth, no API key, works offline. */
export function googleCalendarUrl(input: {
  title: string;
  description?: string;
  location?: string;
  startsAt: string;
  endsAt: string;
}): string {
  const stamp = (iso: string) =>
    new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: input.title,
    dates: `${stamp(input.startsAt)}/${stamp(input.endsAt)}`,
    details: input.description ?? "",
    location: input.location ?? "Aligarh Muslim University",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Stable initials for avatar fallbacks. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
