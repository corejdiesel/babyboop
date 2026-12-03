/** Date helpers for children's ages and the monthly send cycle. All local time. */

export type SendDay = 'first' | 'fifteenth' | 'last';

export const SEND_DAY_LABEL: Record<SendDay, string> = {
  first: '1st of the month',
  fifteenth: '15th of the month',
  last: 'Last day of the month',
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function monthName(d: Date) {
  return MONTHS[d.getMonth()];
}

/** "2026-12" style key used to group moments into an issue. */
export function issueKey(d: Date = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Next send date strictly after today (sending covers the month that just ended). */
export function nextSendDate(day: SendDay, from: Date = new Date()): Date {
  const y = from.getFullYear();
  const m = from.getMonth();
  const candidate = (yy: number, mm: number) => {
    if (day === 'first') return new Date(yy, mm + 1, 1, 9);
    if (day === 'fifteenth') return new Date(yy, mm, 15, 9);
    return new Date(yy, mm + 1, 0, 18); // last day of month mm
  };
  let c = candidate(y, m);
  if (c <= from) c = candidate(y, m + 1);
  return c;
}

export function daysUntil(d: Date, from: Date = new Date()) {
  const ms = d.getTime() - from.getTime();
  return Math.max(0, Math.ceil(ms / 86400000));
}

export function prettyDate(d: Date) {
  return `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
}

/** Parse "DD/MM/YYYY" (UK) into a Date, or null. */
export function parseUkDate(s: string): Date | null {
  const m = s.trim().match(/^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{4})$/);
  if (!m) return null;
  const [, dd, mm, yyyy] = m.map(Number) as unknown as [number, number, number, number];
  const d = new Date(yyyy, mm - 1, dd);
  if (d.getFullYear() !== yyyy || d.getMonth() !== mm - 1 || d.getDate() !== dd) return null;
  return d;
}

/** Whole months between birth and `at`. Negative means not born yet. */
export function ageInMonths(dob: Date, at: Date = new Date()) {
  let months = (at.getFullYear() - dob.getFullYear()) * 12 + (at.getMonth() - dob.getMonth());
  if (at.getDate() < dob.getDate()) months -= 1;
  if (at < dob) return -1;
  return months;
}

export function weeksUntil(due: Date, at: Date = new Date()) {
  return Math.max(0, Math.round((due.getTime() - at.getTime()) / (7 * 86400000)));
}

/** "5 months", "1 year, 2 months", "Due in 6 weeks". */
export function ageLabel(dob: Date, at: Date = new Date()) {
  if (dob > at) {
    const w = weeksUntil(dob, at);
    return w <= 1 ? 'Due any day now' : `Due in ${w} weeks`;
  }
  const m = ageInMonths(dob, at);
  if (m < 1) {
    const w = Math.floor((at.getTime() - dob.getTime()) / (7 * 86400000));
    return w <= 1 ? 'Brand new' : `${w} weeks old`;
  }
  if (m < 24) return `${m} month${m === 1 ? '' : 's'} old`;
  const y = Math.floor(m / 12);
  const r = m % 12;
  return `${y} year${y === 1 ? '' : 's'}${r ? `, ${r} month${r === 1 ? '' : 's'}` : ''} old`;
}
