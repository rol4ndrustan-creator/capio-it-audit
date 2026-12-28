import type { EngineLibrary } from "./types";

/**
 * Dates are "YYYY-MM-DD" and times are "YYYY-MM-DDTHH:mm", both on the Asia/Jakarta wall clock.
 * Jakarta has no daylight saving, so plain arithmetic is exact. Holidays come from an Admin; this module never guesses them.
 */
const DAY = 86_400_000;
const parse = (s: string) => {
  const t = Date.parse(s.length === 10 ? `${s}T00:00Z` : `${s}Z`);
  if (Number.isNaN(t)) throw new Error(`Tanggal tidak sah: ${s}`);
  return t;
};
const day = (t: number) => new Date(t).toISOString().slice(0, 10);
const minute = (t: number) => new Date(t).toISOString().slice(0, 16);

export const addDays = (date: string, n: number) => day(parse(date.slice(0, 10)) + n * DAY);

export function isWorkingDay(date: string, holidays: readonly string[]): boolean {
  const weekday = new Date(parse(date)).getUTCDay();
  return weekday !== 0 && weekday !== 6 && !holidays.includes(date);
}

/** The nth working day after a date. The date itself is not counted. */
export function addWorkingDays(date: string, n: number, holidays: readonly string[]): string {
  let d = date.slice(0, 10);
  for (let left = n; left > 0; ) {
    d = addDays(d, 1);
    if (isWorkingDay(d, holidays)) left--;
  }
  return d;
}

function shift(date: string, step: 1 | -1, holidays: readonly string[]): string {
  let d = date;
  while (!isWorkingDay(d, holidays)) d = addDays(d, step);
  return d;
}

/** Current date in Jakarta for a real instant. */
export const jakartaDate = (instant: Date) => day(instant.getTime() + 7 * 3_600_000);

export interface IncidentResult {
  notifyBy: string | null;
  reportBy: string | null;
  notes: string[];
}

/** Reads the limits from the library text, so no number lives in code. Unsupported types answer "Tanya Lead". */
export function incidentDeadlines(library: EngineLibrary, auditType: string, occurred: string, known: string, holidays: readonly string[]): IncidentResult {
  if (parse(known) < parse(occurred)) throw new Error("Waktu diketahui tidak boleh sebelum waktu kejadian");
  const limit = library.incident_limits.find((l) => l.audit_types.includes(auditType));
  if (!limit?.notify || !limit.report) return { notifyBy: null, reportBy: null, notes: [limit?.message ?? "Belum didukung. Tanya Lead"] };

  const notify = /^(\d+) (minutes|hours) after KNOWN$/.exec(limit.notify);
  const report = /^(\d+) (calendar|working) days after (OCCURRED|KNOWN)/.exec(limit.report);
  if (!notify || !report) return { notifyBy: null, reportBy: null, notes: ["Batas belum bisa dihitung. Tanya Lead"] };
  const start = report[3] === "KNOWN" ? known : occurred;
  const days = Number(report[1]);
  return {
    notifyBy: minute(parse(known) + Number(notify[1]) * (notify[2] === "hours" ? 60 : 1) * 60_000),
    reportBy: report[2] === "working" ? addWorkingDays(start, days, holidays) : addDays(start, days),
    notes: limit.report.includes("Lead to confirm") ? ["Lead memastikan titik awal hitungan"] : [],
  };
}

/** Whether a report was on time. Same day but later on the clock than the occurrence goes to the Lead, as the library says. */
export function incidentReportVerdict(library: EngineLibrary, auditType: string, occurred: string, known: string, reported: string, holidays: readonly string[]) {
  const { reportBy } = incidentDeadlines(library, auditType, occurred, known, holidays);
  if (!reportBy) return "Tanya Lead" as const;
  const date = reported.slice(0, 10);
  if (date > reportBy) return "Terlambat" as const;
  const boundary = library.incident_limits.find((l) => l.audit_types.includes(auditType))?.report?.includes("Hari batas");
  return boundary && date === reportBy && reported.slice(11) > occurred.slice(11) ? ("Hari batas: tanya Lead" as const) : ("Tepat waktu" as const);
}

const REPORT_WORKING_DAYS = 10;

/** BI PJP audits: 10 working days after the report is finished. Null for other audit types. */
export const reportDueDate = (auditType: string, finished: string, holidays: readonly string[]) =>
  auditType.startsWith("BI PJP") ? addWorkingDays(finished, REPORT_WORKING_DAYS, holidays) : null;

export interface CalendarDate {
  date: string | null;
  /** The library marks this holiday shift as not verified. */
  unverifiedShift: boolean;
}

/** The date of a calendar duty in a given year. Null when the library text is not understood: show "Tanya Lead". */
export function calendarDate(item: EngineLibrary["calendar"][number], year: number, holidays: readonly string[]): CalendarDate {
  const unverifiedShift = !!item.if_holiday?.includes("not verified");
  const fixed = /^(\d\d-\d\d) \(MM-DD\)$/.exec(item.date);
  const after = /^(\d+) working days after 31 December of the previous year$/.exec(item.date);
  let date: string | null = null;
  if (fixed) date = `${year}-${fixed[1]}`;
  else if (item.date === "last day of February") date = addDays(`${year}-03-01`, -1);
  else if (item.date === "last working day of June") date = shift(`${year}-06-30`, -1, holidays);
  else if (after) date = addWorkingDays(`${year - 1}-12-31`, Number(after[1]), holidays);
  if (date && item.if_holiday) date = shift(date, item.if_holiday.startsWith("next") ? 1 : -1, holidays);
  return { date, unverifiedShift };
}
