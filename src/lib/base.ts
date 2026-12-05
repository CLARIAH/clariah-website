// Base URL with a guaranteed trailing slash.
// Use `url('news/')` or `${base}news/` for every internal link and image.
const raw = import.meta.env.BASE_URL ?? '/';
export const base = raw.endsWith('/') ? raw : raw + '/';

/** Prefix an internal path with the base path. Accepts "news/", "/news/" or full URLs. */
export function url(path = ''): string {
  if (/^(https?:|mailto:|#)/.test(path)) return path;
  return base + path.replace(/^\//, '');
}

const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const fmtShort = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/** Labels for events that are not open to everyone (events.audience). */
export const audienceLabel = { invitation: 'By invitation', internal: 'Internal' } as Record<string, string | undefined>;

export function formatDate(d: Date): string {
  return fmt.format(d);
}

/** "6–9 July 2026", "30 June – 2 July 2025" or "3 December 2026". */
export function formatRange(start: Date, end?: Date): string {
  if (!end || end.getTime() === start.getTime()) return fmt.format(start);
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  const sameMonth = sameYear && start.getUTCMonth() === end.getUTCMonth();
  if (sameMonth) return `${start.getUTCDate()}–${fmt.format(end)}`;
  if (sameYear) return `${fmtShort.format(start)} – ${fmt.format(end)}`;
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

/** An event counts as upcoming until the end of its last day. */
export function isUpcoming(start: Date, end?: Date, now = new Date()): boolean {
  const last = new Date(end ?? start);
  last.setUTCHours(23, 59, 59, 999);
  return last >= now;
}
