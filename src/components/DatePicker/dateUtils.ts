/** Date helpers for Calendar and DatePicker. Dates are local, at midnight; time is ignored. */

export type DatePickerMode = 'day' | 'week' | 'month';
export const datePickerModes: DatePickerMode[] = ['day', 'week', 'month'];

/**
 * A period from `start` to `end`, both included. In `day` mode they are days; in `month` mode the first days
 * of the first and the last month.
 */
export interface DateRange {
  start: Date;
  end: Date;
}

/** The range between two picks, earlier one first. */
export const orderRange = (a: Date, b: Date): DateRange => (a <= b ? { start: a, end: b } : { start: b, end: a });

/** First day of the week: `0` Sunday, `1` Monday. */
export type WeekStart = 0 | 1;

/** The one date format (US): `MM/DD/YYYY` for days and weeks, `MM/YYYY` for months. */
export const DAY_FORMAT = 'MM/DD/YYYY';
export const MONTH_FORMAT = 'MM/YYYY';

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Adds months, keeping the day where it exists (Jan 31 + 1 month = Feb 28/29). */
export const addMonths = (d: Date, n: number) => {
  const first = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), last));
};
export const startOfWeek = (d: Date, weekStart: WeekStart) => addDays(d, -((d.getDay() - weekStart + 7) % 7));

export const sameDay = (a?: Date | null, b?: Date | null) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const sameMonth = (a?: Date | null, b?: Date | null) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

/** The value a mode stores: the day itself, the first day of its week, or the first day of its month. */
export const normalize = (d: Date, mode: DatePickerMode, weekStart: WeekStart) =>
  mode === 'week' ? startOfWeek(startOfDay(d), weekStart) : mode === 'month' ? startOfMonth(d) : startOfDay(d);

/** `true` when the period (day, week or month) has no day between `min` and `max`. */
export function outOfRange(d: Date, mode: DatePickerMode, weekStart: WeekStart, min?: Date, max?: Date) {
  const from = normalize(d, mode, weekStart);
  const to = mode === 'week' ? addDays(from, 6) : mode === 'month' ? new Date(from.getFullYear(), from.getMonth() + 1, 0) : from;
  return (!!min && to < startOfDay(min)) || (!!max && from > startOfDay(max));
}

/** The 6 × 7 days shown for a month, starting on `weekStart`. */
export function monthGrid(month: Date, weekStart: WeekStart): Date[][] {
  const first = startOfWeek(startOfMonth(month), weekStart);
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(first, w * 7 + d)));
}

const pad = (n: number, len = 2) => String(n).padStart(len, '0');

/** The typing pattern of a mode: `MM/DD/YYYY`, or `MM/YYYY` for months. */
export const patternFor = (mode: DatePickerMode) => (mode === 'month' ? MONTH_FORMAT : DAY_FORMAT);

/** Formats a date with a pattern made of `DD`, `MM`, `YYYY` and separators. */
export function formatDate(d: Date, pattern: string) {
  return pattern.replace('YYYY', pad(d.getFullYear(), 4)).replace('MM', pad(d.getMonth() + 1)).replace('DD', pad(d.getDate()));
}

/**
 * Input mask: keeps digits only (up to the pattern's length) and puts the separators in as you type.
 * `0215` with `MM/DD/YYYY` gives `02/15/`. Pass `trailingSeparator: false` while deleting, so Backspace
 * can remove a separator.
 */
export function maskDate(text: string, pattern: string, trailingSeparator = true) {
  const digits = text.replace(/\D/g, '');
  let out = '';
  let i = 0;
  for (const ch of pattern) {
    if (i >= digits.length) break;
    if (/[DMY]/.test(ch)) out += digits[i++];
    else out += ch;
  }
  // A separator right after the last digit, so the next part starts clean.
  const next = pattern[out.length];
  if (trailingSeparator && i === digits.length && out.length > 0 && next && !/[DMY]/.test(next) && i < pattern.replace(/[^DMY]/g, '').length) out += next;
  return out;
}

/** Parses a masked text. `undefined` while it is incomplete, `null` when complete but not a real date. */
export function parseDate(text: string, pattern: string): Date | null | undefined {
  if (text.length < pattern.length) return undefined;
  const pick = (token: string) => {
    const at = pattern.indexOf(token);
    return at < 0 ? 1 : Number(text.slice(at, at + token.length));
  };
  const y = pick('YYYY');
  const m = pick('MM');
  const d = pick('DD');
  if (y < 1000 || m < 1 || m > 12 || d < 1) return null;
  const date = new Date(y, m - 1, d);
  return date.getMonth() === m - 1 && date.getDate() === d ? date : null;
}
