import { describe, expect, it } from 'vitest'
import {
  addDays,
  isoWeekOf,
  mondayOf,
  monthOfWeek,
  parseWeekId,
  weekId,
  weeksBetween,
} from './calendar'

describe('isoWeekOf', () => {
  it('numbers the weeks of the mockups', () => {
    expect(isoWeekOf('2026-11-30')).toEqual({ year: 2026, week: 49 })
    expect(isoWeekOf('2026-12-06')).toEqual({ year: 2026, week: 49 })
    expect(isoWeekOf('2026-12-07')).toEqual({ year: 2026, week: 50 })
  })

  it('puts year boundaries in the year of the Thursday', () => {
    // 2026 starts on a Thursday, so it has 53 weeks and its last one ends in 2027.
    expect(isoWeekOf('2027-01-03')).toEqual({ year: 2026, week: 53 })
    expect(isoWeekOf('2027-01-04')).toEqual({ year: 2027, week: 1 })
    // 2025-12-29 is the Monday of 2026-W01.
    expect(isoWeekOf('2025-12-29')).toEqual({ year: 2026, week: 1 })
  })
})

describe('mondayOf', () => {
  it('is the inverse of isoWeekOf on Mondays', () => {
    for (let day = 0; day < 800; day += 7) {
      const monday = addDays('2025-12-29', day)
      expect(mondayOf(isoWeekOf(monday))).toBe(monday)
    }
  })
})

describe('week ids', () => {
  it('round-trips', () => {
    expect(weekId({ year: 2026, week: 8 })).toBe('2026-W08')
    expect(parseWeekId('2026-W08')).toEqual({ year: 2026, week: 8 })
  })

  it('rejects malformed and impossible weeks', () => {
    expect(parseWeekId('2026-W8')).toBeNull()
    expect(parseWeekId('2026-W00')).toBeNull()
    expect(parseWeekId('2026-W53')).toEqual({ year: 2026, week: 53 })
    expect(parseWeekId('2027-W53')).toBeNull()
  })
})

describe('weeksBetween', () => {
  it('counts the weeks before a race week', () => {
    // Race on Sunday 2027-01-17, in the week of Monday 2027-01-11.
    expect(weeksBetween('2026-11-30', '2027-01-11')).toBe(6)
  })
})

describe('monthOfWeek', () => {
  it('lists a straddling week under the month of its Thursday', () => {
    // 30 Nov – 6 Dec 2026: four days in December.
    expect(monthOfWeek('2026-11-30')).toBe('2026-12')
    // 28 Sep – 4 Oct 2026: Thursday 1 October.
    expect(monthOfWeek('2026-09-28')).toBe('2026-10')
    // 26 Oct – 1 Nov 2026: Thursday 29 October.
    expect(monthOfWeek('2026-10-26')).toBe('2026-10')
  })
})
