/**
 * Number formatting for the French interface (D-021): decimal comma, metric units, pace in min/km.
 *
 * Barlow has no narrow no-break space (U+202F), which `Intl.NumberFormat('fr-FR')` puts between
 * thousands and before units: left as is, that character would be drawn by a fallback font. Every
 * formatter here swaps it for a regular no-break space (D-054).
 */

const NARROW_NBSP = / /g
const NBSP = ' '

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

/** Long duration in hours and minutes, rounded to the minute: `12360` → `3 h 26`. */
export function formatHoursMinutes(seconds: number): string {
  const minutes = Math.round(seconds / 60)
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}${NBSP}h${NBSP}${pad2(m)}` : `${m}${NBSP}min`
}
