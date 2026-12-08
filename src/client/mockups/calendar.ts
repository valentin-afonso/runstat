/**
 * ISO 8601 week arithmetic on local calendar dates `YYYY-MM-DD` (D-021: Monday to Sunday, in the
 * activity's local time). Dates are handled as UTC midnights, so no time zone can shift them.
 * Written for the M1 mockups; the domain version belongs to M3 (business-rules.md §1, §4).
 */

const DAY_MS = 86_400_000

function toUtc(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

const toIso = (utc: number) => new Date(utc).toISOString().slice(0, 10)

/** Monday = 0 … Sunday = 6. */
const weekday = (utc: number) => (new Date(utc).getUTCDay() + 6) % 7

export function addDays(isoDate: string, days: number): string {
  return toIso(toUtc(isoDate) + days * DAY_MS)
}

export interface IsoWeek {
  /** ISO week-numbering year: the year of the week's Thursday, not always the calendar year. */
  year: number
  week: number
}

/** ISO week of a calendar date: `2026-12-06` → 2026-W49, `2027-01-01` → 2026-W53. */
export function isoWeekOf(isoDate: string): IsoWeek {
  const utc = toUtc(isoDate)
  const thursday = new Date(utc + (3 - weekday(utc)) * DAY_MS)
  const year = thursday.getUTCFullYear()
  const dayOfYear = (thursday.getTime() - Date.UTC(year, 0, 1)) / DAY_MS
  return { year, week: Math.floor(dayOfYear / 7) + 1 }
}

/** Monday of an ISO week: 2026-W49 → `2026-11-30`. */
export function mondayOf({ year, week }: IsoWeek): string {
  const jan4 = Date.UTC(year, 0, 4)
  return toIso(jan4 - weekday(jan4) * DAY_MS + (week - 1) * 7 * DAY_MS)
}

/** URL form of a week, as in `/weeks?week=2026-W48` (features.md). */
export function weekId({ year, week }: IsoWeek): string {
  return `${year}-W${String(week).padStart(2, '0')}`
}

const WEEK_ID = /^(\d{4})-W(\d{2})$/

export function parseWeekId(id: string): IsoWeek | null {
  const match = WEEK_ID.exec(id)
  if (!match) return null
  const week = { year: Number(match[1]), week: Number(match[2]) }
  // Rejects W00 and a W53 the year does not have.
  return week.week >= 1 && weekId(isoWeekOf(mondayOf(week))) === id ? week : null
}

/** Whole weeks from one Monday to a later one. */
export function weeksBetween(fromMonday: string, toMonday: string): number {
  return Math.round((toUtc(toMonday) - toUtc(fromMonday)) / (7 * DAY_MS))
}

/**
 * Month a week is listed under, as `YYYY-MM`: the month of its Thursday, i.e. the month holding
 * most of its days (ISO's own rule for the year). Proposed for O-22, which is still open.
 */
export function monthOfWeek(monday: string): string {
  return addDays(monday, 3).slice(0, 7)
}
