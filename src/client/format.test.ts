import { describe, expect, it } from 'vitest'
import {
  daysBetween,
  formatDayMonth,
  formatDuration,
  formatHoursMinutes,
  formatKm,
  formatLongDate,
  formatMonthTitle,
  formatNumber,
  formatPace,
  formatPercent,
  formatShortDate,
  formatWeekdayDay,
  formatWeekRange,
} from './format'

const NBSP = String.fromCharCode(0x00a0)

describe('formatNumber', () => {
  it('uses a decimal comma and a no-break space between thousands, never U+202F', () => {
    expect(formatNumber(12345.6, 1)).toBe(`12${NBSP}345,6`)
    expect(formatNumber(1234567)).toBe(`1${NBSP}234${NBSP}567`)
    expect(formatNumber(12345.6, 1)).not.toContain(String.fromCharCode(0x202f))
  })

  it('keeps the requested decimals', () => {
    expect(formatNumber(52.1, 1)).toBe('52,1')
    expect(formatNumber(0, 1)).toBe('0,0')
    expect(formatKm(42.27)).toBe('42,3')
  })
})

describe('formatPercent', () => {
  it('rounds and separates the sign with a no-break space', () => {
    expect(formatPercent(0.81)).toBe(`81${NBSP}%`)
    expect(formatPercent(0.4149)).toBe(`41${NBSP}%`)
  })
})

describe('formatPace', () => {
  it('writes minutes and seconds per kilometre', () => {
    expect(formatPace(343)).toBe('5:43')
    expect(formatPace(300)).toBe('5:00')
  })

  it('carries a rounded 60 seconds into the minute', () => {
    expect(formatPace(359.6)).toBe('6:00')
  })
})

describe('formatDuration', () => {
  it('drops the hours under one hour', () => {
    expect(formatDuration(3149)).toBe('52:29')
    expect(formatDuration(59)).toBe('0:59')
  })

  it('writes hours, minutes and seconds above', () => {
    expect(formatDuration(6277)).toBe('1:44:37')
    expect(formatDuration(3599.6)).toBe('1:00:00')
  })
})

describe('calendar dates', () => {
  it('formats a local date with and without its weekday', () => {
    expect(formatShortDate('2026-12-06')).toBe('dim. 6 déc.')
    expect(formatDayMonth('2027-01-17')).toBe('17 janv.')
  })

  it('writes a date in full, capitalised, as a page title', () => {
    expect(formatLongDate('2026-12-06')).toBe('Dimanche 6 décembre')
    expect(formatLongDate('2026-11-08')).toBe('Dimanche 8 novembre')
  })

  it('counts whole days across a year end and a DST change', () => {
    expect(daysBetween('2026-12-06', '2027-01-17')).toBe(42)
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
    expect(daysBetween('2026-12-06', '2026-12-06')).toBe(0)
  })
})

describe('formatHoursMinutes', () => {
  it('writes long durations in hours and minutes', () => {
    expect(formatHoursMinutes(12360)).toBe(`3${NBSP}h${NBSP}26`)
    expect(formatHoursMinutes(1500)).toBe(`25${NBSP}min`)
  })
})

describe('week and month labels', () => {
  it('writes a day of the week and a week range', () => {
    expect(formatWeekdayDay('2026-11-30')).toBe('lun. 30')
    expect(formatWeekRange('2026-11-30', '2026-12-06')).toBe('30 nov. – 6 déc.')
  })

  it('capitalises a month and adds the year only when it differs', () => {
    expect(formatMonthTitle('2026-12', 2026)).toBe('Décembre')
    expect(formatMonthTitle('2025-07', 2026)).toBe('Juillet 2025')
  })
})
