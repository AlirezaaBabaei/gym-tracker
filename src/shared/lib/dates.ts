const day = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const dayWithYear = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const month = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });
const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });

/** "Mon, 21 Dec" this year, "21 Dec 2025" before that. */
export function formatDay(iso: string, now = new Date()): string {
  const date = new Date(iso);
  return date.getFullYear() === now.getFullYear() ? day.format(date) : dayWithYear.format(date);
}

export function formatMonth(iso: string): string {
  return month.format(new Date(iso));
}

export function formatTime(iso: string): string {
  return time.format(new Date(iso));
}

/** "48 min" or "1 h 12 min". */
export function formatDuration(startIso: string, endIso: string): string {
  const minutes = Math.max(0, Math.round((Date.parse(endIso) - Date.parse(startIso)) / 60_000));
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

/** The local day as "2026-12-21", the form date inputs use. */
export function toDay(date: Date): string {
  const pad = (value: number, length: number) => String(value).padStart(length, '0');
  return [pad(date.getFullYear(), 4), pad(date.getMonth() + 1, 2), pad(date.getDate(), 2)].join(
    '-',
  );
}

/** The same time of day on another day. */
export function moveToDay(iso: string, day: string): string {
  const [year = 0, monthNumber = 1, dayOfMonth = 1] = day.split('-').map(Number);
  const date = new Date(iso);
  date.setFullYear(year, monthNumber - 1, dayOfMonth);
  return date.toISOString();
}

/** The seven days, Monday first, of the week that contains `date`. */
export function weekOf(date: Date): Date[] {
  const daysSinceMonday = (date.getDay() + 6) % 7;
  return Array.from(
    { length: 7 },
    (_, index) =>
      new Date(date.getFullYear(), date.getMonth(), date.getDate() - daysSinceMonday + index),
  );
}
