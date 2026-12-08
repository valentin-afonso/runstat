/**
 * Number formatting for the French interface (D-021): decimal comma, metric units, pace in min/km.
 *
 * Barlow has no narrow no-break space (U+202F), which `Intl.NumberFormat('fr-FR')` puts between
 * thousands and before units: left as is, that character would be drawn by a fallback font. Every
 * formatter here swaps it for a regular no-break space (D-054).
 */

// Written as char codes: the formatter would otherwise turn escapes into invisible characters.
const NARROW_NBSP = new RegExp(String.fromCharCode(0x202f), 'g')
const NBSP = String.fromCharCode(0x00a0)

const withNbsp = (text: string) => text.replace(NARROW_NBSP, NBSP)

const numberFormats = new Map<number, Intl.NumberFormat>()

/** `12345.6` → `12 345,6` (no-break space), with a fixed number of decimals. */
export function formatNumber(value: number, decimals = 0): string {
  let format = numberFormats.get(decimals)
  if (!format) {
    format = new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
    numberFormats.set(decimals, format)
  }
  return withNbsp(format.format(value))
}

/** Distance in kilometres with one decimal: `42.27` → `42,3`. */
export function formatKm(km: number): string {
  return formatNumber(km, 1)
}

const percentFormat = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 0 })

/** `0.81` → `81 %` (no-break space). */
export function formatPercent(ratio: number): string {
  return withNbsp(percentFormat.format(ratio))
}

const pad2 = (n: number) => String(n).padStart(2, '0')

/** Pace from seconds per kilometre, rounded to the second: `343` → `5:43`. */
export function formatPace(secondsPerKm: number): string {
  const total = Math.round(secondsPerKm)
  return `${Math.floor(total / 60)}:${pad2(total % 60)}`
}

/** Clock duration, rounded to the second: `3149` → `52:29`, `6277` → `1:44:37`. */
export function formatDuration(seconds: number): string {
  const total = Math.round(seconds)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${m}:${pad2(s)}`
}

const shortDateFormat = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})
const dayMonthFormat = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

/** Parses a local calendar date `YYYY-MM-DD` as a UTC instant, so that no time zone shifts it. */
function calendarDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

/** Local calendar date with its weekday: `2026-12-06` → `dim. 6 déc.` */
export function formatShortDate(isoDate: string): string {
  return withNbsp(shortDateFormat.format(calendarDate(isoDate)))
}

/** Local calendar date without the weekday: `2026-11-08` → `8 nov.` */
export function formatDayMonth(isoDate: string): string {
  return withNbsp(dayMonthFormat.format(calendarDate(isoDate)))
}

/** Whole days from one calendar date to another: `2026-12-06` → `2027-01-17` is 42. */
export function daysBetween(fromIsoDate: string, toIsoDate: string): number {
  return Math.round(
    (calendarDate(toIsoDate).getTime() - calendarDate(fromIsoDate).getTime()) / 86_400_000,
  )
}

/** Long duration in hours and minutes, rounded to the minute: `12360` → `3 h 26`. */
export function formatHoursMinutes(seconds: number): string {
  const minutes = Math.round(seconds / 60)
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}${NBSP}h${NBSP}${pad2(m)}` : `${m}${NBSP}min`
}

const weekdayDayFormat = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

/** Local calendar date as a day of the week: `2026-11-30` → `lun. 30` */
export function formatWeekdayDay(isoDate: string): string {
  return withNbsp(weekdayDayFormat.format(calendarDate(isoDate)))
}

/** Range of a week, Monday to Sunday: `30 nov. – 6 déc.` */
export function formatWeekRange(monday: string, sunday: string): string {
  return `${formatDayMonth(monday)} – ${formatDayMonth(sunday)}`
}

const longDateFormat = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** Local calendar date in full, as a page title: `2026-12-06` → `Dimanche 6 décembre` */
export function formatLongDate(isoDate: string): string {
  return capitalise(withNbsp(longDateFormat.format(calendarDate(isoDate))))
}

const monthFormat = new Intl.DateTimeFormat('fr-FR', { month: 'long', timeZone: 'UTC' })

/** Title of a month `YYYY-MM`, the year only when it differs: `Décembre`, `Juillet 2025`. */
export function formatMonthTitle(yearMonth: string, currentYear: number): string {
  const [y, m] = yearMonth.split('-').map(Number)
  const title = capitalise(monthFormat.format(new Date(Date.UTC(y, m - 1, 1))))
  return y === currentYear ? title : `${title} ${y}`
}
