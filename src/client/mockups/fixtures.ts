import type { SessionType } from '#/domain/session-type'

/**
 * Frozen fictitious data for the M1 mockups (D-060). Values are consistent with each other and with
 * the business rules (pace = time / distance, countdown from "today", 10 km record from the race of
 * week 45), so that the screens can be judged on believable content. Not real data (D-033).
 */
export const TODAY = '2026-12-06'

export interface DayRun {
  type: SessionType
  km: number
}

export const homeFixture = {
  week: {
    number: 49,
    goalKm: 45,
    /** Monday to Sunday (D-021); `null` for a rest day. */
    days: [
      { type: 'easy', km: 8 },
      null,
      { type: 'intervals', km: 10.2 },
      null,
      { type: 'recovery', km: 5.8 },
      null,
      { type: 'long', km: 18.3 },
    ] satisfies (DayRun | null)[],
    todayIndex: 6,
  },
  race: {
    name: 'Semi-marathon',
    date: '2027-01-17',
    goalSeconds: 5340,
    predictedSeconds: 5440,
  },
  vo2max: { value: 52.1, source: 'garmin' as const },
  efPace: {
    secondsPerKm: 342,
    trendSecondsPerKm: -4,
    trendDays: 30,
    confidence: 'high' as const,
  },
  records: [
    { distance: '5 km', seconds: 1188, date: '2026-10-11', race: false },
    { distance: '10 km', seconds: 2472, date: '2026-11-08', race: true },
  ],
  longestRun: { km: 32.4, date: '2026-09-13' },
  lastSession: {
    type: 'long' as SessionType,
    date: '2026-12-06',
    startTime: '08:12',
    km: 18.3,
    seconds: 6277,
    avgHr: 142,
  },
}
