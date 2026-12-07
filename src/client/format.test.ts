import { describe, expect, it } from 'vitest'
import {
  formatDuration,
  formatHoursMinutes,
  formatKm,
  formatNumber,
  formatPace,
  formatPercent,
} from './format'

const NBSP = ' '

describe('formatNumber', () => {
  it('uses a decimal comma and a no-break space between thousands, never U+202F', () => {
    expect(formatNumber(12345.6, 1)).toBe(`12${NBSP}345,6`)
    expect(formatNumber(1234567)).toBe(`1${NBSP}234${NBSP}567`)
    expect(formatNumber(12345.6, 1)).not.toMatch(/ /)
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

describe('formatHoursMinutes', () => {
  it('writes long durations in hours and minutes', () => {
    expect(formatHoursMinutes(12360)).toBe(`3${NBSP}h${NBSP}26`)
    expect(formatHoursMinutes(1500)).toBe(`25${NBSP}min`)
  })
})
