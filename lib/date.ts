import type { ReportGranularity } from '@/types/planner';

const WIB_TIMEZONE = 'Asia/Jakarta';

const wibDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: WIB_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const wibDisplayFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: WIB_TIMEZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

function parseDateParts(dateStr: string): { year: number; month: number; day: number } {
  const [y, m, d] = dateStr.split('-').map(Number);
  return { year: y, month: m, day: d };
}

function formatUTCDateParts(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toUTCDate(dateStr: string): Date {
  const { year, month, day } = parseDateParts(dateStr);
  return new Date(Date.UTC(year, month - 1, day));
}

export function getTodayWIB(): string {
  return wibDateFormatter.format(new Date());
}

export function shiftDateWIB(dateStr: string, days: number): string {
  const date = toUTCDate(dateStr);
  date.setUTCDate(date.getUTCDate() + days);
  return formatUTCDateParts(date);
}

export function formatDisplayDateWIB(dateStr: string): string {
  const { year, month, day } = parseDateParts(dateStr);
  const safeInstant = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return wibDisplayFormatter.format(safeInstant);
}

export function startOfWeekWIB(dateStr: string): string {
  const date = toUTCDate(dateStr);
  const dayOfWeek = date.getUTCDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  date.setUTCDate(date.getUTCDate() + diffToMonday);
  return formatUTCDateParts(date);
}

export function startOfMonthWIB(dateStr: string): string {
  const { year, month } = parseDateParts(dateStr);
  return `${year}-${String(month).padStart(2, '0')}-01`;
}

export function startOfQuarterWIB(dateStr: string): string {
  const { year, month } = parseDateParts(dateStr);
  const quarterStartMonth = Math.floor((month - 1) / 3) * 3 + 1;
  return `${year}-${String(quarterStartMonth).padStart(2, '0')}-01`;
}

export function shiftPeriodWIB(
  dateStr: string,
  granularity: ReportGranularity,
  delta: number
): string {
  if (granularity === 'daily') {
    return shiftDateWIB(dateStr, delta);
  }
  if (granularity === 'weekly') {
    return shiftDateWIB(dateStr, delta * 7);
  }

  const date = toUTCDate(dateStr);
  const monthsToAdd = granularity === 'monthly' ? delta : delta * 3;
  date.setUTCMonth(date.getUTCMonth() + monthsToAdd);
  return formatUTCDateParts(date);
}

export function formatPeriodLabelWIB(
  dateStr: string,
  granularity: ReportGranularity
): string {
  if (granularity === 'daily') {
    return dateStr;
  }
  const { year, month } = parseDateParts(dateStr);
  if (granularity === 'monthly') {
    return `${year}-${String(month).padStart(2, '0')}`;
  }
  if (granularity === 'quarterly') {
    const quarter = Math.floor((month - 1) / 3) + 1;
    return `${year}-Q${quarter}`;
  }

  const date = toUTCDate(dateStr);
  const target = new Date(date.valueOf());
  const dayNum = (date.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNum + 3);
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  const diff = target.getTime() - firstThursday.getTime();
  const week = 1 + Math.round(diff / (7 * 24 * 60 * 60 * 1000));
  return `${target.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}
