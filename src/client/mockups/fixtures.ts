import type { SessionType } from '#/domain/session-type'
import { addDays, mondayOf, weekId } from './calendar'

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

/** Per-type profile of the fictitious sessions: pace, heart rate, climb, time in HR zones Z1–Z5. */
const PROFILES: Record<
  SessionType,
  { secondsPerKm: number; avgHr: number; climbPerKm: number; zones: readonly number[] }
> = {
  recovery: { secondsPerKm: 372, avgHr: 128, climbPerKm: 5, zones: [0.55, 0.43, 0.02, 0, 0] },
  easy: { secondsPerKm: 349, avgHr: 139, climbPerKm: 7, zones: [0.12, 0.78, 0.09, 0.01, 0] },
  long: { secondsPerKm: 343, avgHr: 142, climbPerKm: 9, zones: [0.06, 0.74, 0.17, 0.03, 0] },
  hills: { secondsPerKm: 356, avgHr: 151, climbPerKm: 24, zones: [0.08, 0.4, 0.27, 0.2, 0.05] },
  threshold: {
    secondsPerKm: 298,
    avgHr: 157,
    climbPerKm: 6,
    zones: [0.07, 0.3, 0.18, 0.42, 0.03],
  },
  intervals: {
    secondsPerKm: 312,
    avgHr: 152,
    climbPerKm: 5,
    zones: [0.1, 0.38, 0.14, 0.2, 0.18],
  },
  race: { secondsPerKm: 247, avgHr: 172, climbPerKm: 4, zones: [0.01, 0.02, 0.05, 0.3, 0.62] },
}

/** `[day (0 = Monday), type, km, seconds?]`; seconds are derived from the profile when absent. */
type RunSpec = readonly [number, SessionType, number, number?]

/**
 * ISO weeks of 2026 from the first session to "today", with a two-week break in August and a rest
 * week after the 10 km race, so that empty weeks show (D-032). Week 49 is the week of the home
 * mockup, week 45 holds the 10 km race record, week 37 the longest run.
 */
const WEEK_SPECS: { week: number; runs: RunSpec[]; goalKm?: number }[] = [
  {
    week: 27,
    runs: [
      [0, 'easy', 7.2],
      [2, 'easy', 8.4],
      [4, 'hills', 7.5],
      [6, 'long', 14.2],
    ],
  },
  {
    week: 28,
    runs: [
      [1, 'easy', 8],
      [3, 'threshold', 9],
      [5, 'recovery', 5],
      [6, 'long', 15.6],
    ],
  },
  {
    week: 29,
    runs: [
      [0, 'easy', 8.5],
      [2, 'intervals', 9.4],
      [4, 'easy', 7],
      [6, 'long', 17],
    ],
  },
  {
    week: 30,
    runs: [
      [1, 'easy', 9.2],
      [3, 'hills', 8.1],
      [6, 'long', 18.4],
    ],
  },
  {
    week: 31,
    runs: [
      [0, 'recovery', 5.5],
      [2, 'easy', 8],
    ],
  },
  { week: 32, runs: [] },
  { week: 33, runs: [] },
  {
    week: 34,
    runs: [
      [1, 'easy', 6],
      [3, 'easy', 7],
      [6, 'long', 12],
    ],
    goalKm: 25,
  },
  {
    week: 35,
    runs: [
      [0, 'easy', 8],
      [2, 'threshold', 9.5],
      [4, 'recovery', 5.2],
      [6, 'long', 19.5],
    ],
  },
  {
    week: 36,
    runs: [
      [0, 'easy', 8.6],
      [2, 'intervals', 10],
      [4, 'easy', 7.4],
      [6, 'long', 24],
    ],
  },
  {
    week: 37,
    runs: [
      [1, 'easy', 8.2],
      [3, 'hills', 8.8],
      [4, 'recovery', 5],
      [6, 'long', 32.4],
    ],
    goalKm: 55,
  },
  {
    week: 38,
    runs: [
      [1, 'recovery', 6],
      [3, 'easy', 8],
      [6, 'long', 14],
    ],
  },
  {
    week: 39,
    runs: [
      [0, 'easy', 8.4],
      [2, 'threshold', 10.2],
      [4, 'easy', 7.2],
      [6, 'long', 18],
    ],
  },
  {
    week: 40,
    runs: [
      [0, 'easy', 9],
      [2, 'intervals', 9.8],
      [4, 'recovery', 5.6],
      [6, 'long', 20.1],
    ],
  },
  {
    week: 41,
    runs: [
      [1, 'easy', 8.8],
      [3, 'hills', 9],
      [4, 'easy', 7],
      [6, 'threshold', 12],
    ],
  },
  {
    week: 42,
    runs: [
      [0, 'easy', 8.2],
      [2, 'intervals', 10.4],
      [4, 'easy', 7.6],
      [6, 'long', 19],
    ],
  },
  {
    week: 43,
    runs: [
      [1, 'easy', 9],
      [3, 'threshold', 11],
      [5, 'recovery', 5.4],
      [6, 'long', 21.1],
    ],
  },
  {
    week: 44,
    runs: [
      [0, 'easy', 11.4],
      [2, 'intervals', 8.8],
      [6, 'long', 11.5],
    ],
  },
  {
    week: 45,
    runs: [
      [1, 'easy', 8],
      [3, 'easy', 5.2],
      [4, 'recovery', 5.2],
      [6, 'race', 10, 2472],
    ],
    goalKm: 30,
  },
  { week: 46, runs: [] },
  {
    week: 47,
    runs: [
      [1, 'easy', 10.5],
      [3, 'hills', 8.2],
      [4, 'recovery', 4.8],
      [6, 'long', 9.5],
    ],
  },
  {
    week: 48,
    runs: [
      [0, 'easy', 12],
      [2, 'threshold', 9.6],
      [6, 'long', 14.5],
    ],
  },
  {
    week: 49,
    runs: [
      [0, 'easy', 8],
      [2, 'intervals', 10.2],
      [4, 'recovery', 5.8],
      [6, 'long', 18.3, 6277],
    ],
  },
]

export interface MockSession {
  id: string
  date: string
  type: SessionType
  km: number
  seconds: number
  avgHr: number
  climbM: number
  /** Share of the time in each HR zone, Z1 to Z5. */
  zones: readonly number[]
}

export interface MockWeek {
  id: string
  number: number
  monday: string
  sessions: MockSession[]
  /** Goal set for this week only (D-022); the default goal applies otherwise. */
  goalKm?: number
}

/** A few seconds per km of deterministic variation, so that paces do not all look copied. */
const jitter = (week: number, day: number) => (((week * 7 + day) * 5) % 9) - 4

/** Weeks of the Semaines mockup, most recent first. */
export const weeksFixture = {
  defaultGoalKm: homeFixture.week.goalKm,
  race: homeFixture.race,
  weeks: WEEK_SPECS.map(({ week, runs, goalKm }): MockWeek => {
    const id = weekId({ year: 2026, week })
    const monday = mondayOf({ year: 2026, week })
    return {
      id,
      number: week,
      monday,
      goalKm,
      sessions: runs.map(([day, type, km, seconds]) => {
        const profile = PROFILES[type]
        return {
          id: `${id}-${day}`,
          date: addDays(monday, day),
          type,
          km,
          seconds: seconds ?? Math.round(km * (profile.secondsPerKm + jitter(week, day))),
          avgHr: profile.avgHr,
          climbM: Math.round(km * profile.climbPerKm),
          zones: profile.zones,
        }
      }),
    }
  }).reverse(),
}
