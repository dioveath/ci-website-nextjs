/*
 * Dates as the consoles show them. The locale and time zone are fixed (the
 * institute is in Nepal) rather than taken from the machine, so the server
 * and the browser always print the same text and a table rendered on the
 * server never disagrees with one re-rendered in the browser.
 */
export const SITE_TIME_ZONE = 'Asia/Kathmandu';

const DATE = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: SITE_TIME_ZONE,
});

const DATE_TIME = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: SITE_TIME_ZONE,
});

// en-CA prints ISO order (2026-11-21), which sorts and compares as text.
const DAY_KEY = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: SITE_TIME_ZONE,
});

const SHORT_DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: SITE_TIME_ZONE });

type Instant = number | null | undefined;

/** "21 Nov 2026", or an em dash when there is no date. */
export function formatDate(ms: Instant): string {
  return ms ? DATE.format(ms) : '—';
}

/** "21 Nov 2026, 19:15". */
export function formatDateTime(ms: Instant): string {
  return ms ? DATE_TIME.format(ms) : '—';
}

/** The calendar day an instant falls on in Nepal, as "2026-11-21". */
export function dayKey(ms: number): string {
  return DAY_KEY.format(ms);
}

/** "21 Nov" for a day key or an instant. */
export function formatShortDay(value: string | number): string {
  // Noon UTC is the same calendar day in Nepal, whatever the key's day is.
  return SHORT_DAY.format(typeof value === 'number' ? value : Date.parse(`${value}T12:00:00Z`));
}

/** For <time dateTime>. */
export function isoDate(ms: Instant): string | undefined {
  return ms ? new Date(ms).toISOString() : undefined;
}
