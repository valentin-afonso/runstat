import type { SessionType } from '#/domain/session-type'
import { type ActivityDetail, buildActivity, type Structure } from './activity'
import { addDays, mondayOf, weekId } from './calendar'

/**
 * Frozen fictitious data for the M1 mockups (D-060). Values are consistent with each other and with
 * the business rules (pace = time / distance, countdown from "today", 10 km record from the race of
 * week 45, laps and heart rate adding up to the session totals), so that the screens can be judged
 * on believable content. Not real data (D-033).
 */
export const TODAY = '2026-12-06'

/** Per-type profile of the fictitious sessions: pace, climb, time in HR zones Z1–Z5. */
const PROFILES: Record<
  SessionType,
  { secondsPerKm: number; climbPerKm: number; zones: readonly number[] }
> = {
  recovery: { secondsPerKm: 372, climbPerKm: 5, zones: [0.55, 0.43, 0.02, 0, 0] },
  easy: { secondsPerKm: 349, climbPerKm: 7, zones: [0.12, 0.78, 0.09, 0.01, 0] },
  long: { secondsPerKm: 343, climbPerKm: 9, zones: [0.06, 0.74, 0.17, 0.03, 0] },
  hills: { secondsPerKm: 356, climbPerKm: 24, zones: [0.08, 0.4, 0.27, 0.2, 0.05] },
  threshold: { secondsPerKm: 298, climbPerKm: 6, zones: [0.07, 0.3, 0.18, 0.42, 0.03] },
  intervals: { secondsPerKm: 312, climbPerKm: 5, zones: [0.1, 0.38, 0.14, 0.2, 0.18] },
  race: { secondsPerKm: 247, climbPerKm: 4, zones: [0.01, 0.02, 0.05, 0.3, 0.62] },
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

/** Rule of the classification cascade that gave the automatic type (business-rules.md §3). */
export type ClassificationRule =
  | { kind: 'race-event' }
  | { kind: 'structured'; structure: Structure }
  | { kind: 'recovery-effect' }
  | { kind: 'climb'; metersPerKm: number }
  | { kind: 'long'; averageKm: number }
  | { kind: 'hard-zones'; share: number }
  | { kind: 'default' }

export interface MockSession {
  id: string
  weekId: string
  weekNumber: number
  date: string
  /** Local start time, `HH:MM`. */
  startTime: string
  /** Type as listed: the owner's correction when there is one, else the automatic type (D-013). */
  type: SessionType
  /** Type given by the classification cascade, and the rule that gave it. */
  autoType: SessionType
  rule: ClassificationRule
  km: number
  seconds: number
  avgHr: number
  climbM: number
  /** Share of the time in each HR zone, Z1 to Z5. */
  zones: readonly number[]
  detail: ActivityDetail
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

/** Morning on weekends and race days, evening during the week. */
function startTimeOf(week: number, day: number, type: SessionType): string {
  const minute = String((week * 7 + day * 13) % 50).padStart(2, '0')
  if (type === 'race') return '09:30'
  return day >= 5 ? `08:${minute}` : `18:${minute}`
}

/**
 * The cascade of business-rules.md §3, reduced to the signals the fixtures carry: the race and
 * recovery sessions stand for Garmin's event type and training effect, structured sessions for
 * FIT workout steps. `averageKm` is the mean distance of the sessions of the 8 previous weeks.
 */
function classify(
  type: SessionType,
  detail: ActivityDetail,
  km: number,
  climbM: number,
  averageKm: number | null,
): { autoType: SessionType; rule: ClassificationRule } {
  if (type === 'race') return { autoType: 'race', rule: { kind: 'race-event' } }
  if (detail.structure) {
    return {
      autoType: detail.structure.kind,
      rule: { kind: 'structured', structure: detail.structure },
    }
  }
  if (type === 'recovery') return { autoType: 'recovery', rule: { kind: 'recovery-effect' } }
  if (climbM / km >= 20) {
    return { autoType: 'hills', rule: { kind: 'climb', metersPerKm: Math.round(climbM / km) } }
  }
  if (averageKm !== null && km >= 1.5 * averageKm) {
    return { autoType: 'long', rule: { kind: 'long', averageKm } }
  }
  const hard = detail.zones[3] + detail.zones[4]
  if (hard >= 0.2) return { autoType: 'threshold', rule: { kind: 'hard-zones', share: hard } }
  return { autoType: 'easy', rule: { kind: 'default' } }
}

/** Weeks in chronological order, sessions built with their detail and classification. */
function buildWeeks(): MockWeek[] {
  const built: MockWeek[] = []
  for (const { week, runs, goalKm } of WEEK_SPECS) {
    const id = weekId({ year: 2026, week })
    const monday = mondayOf({ year: 2026, week })
    const previous = built.slice(-8).flatMap((w) => w.sessions)
    const averageKm =
      previous.length > 0 ? previous.reduce((sum, s) => sum + s.km, 0) / previous.length : null
    const sessions = runs.map(([day, type, km, givenSeconds]): MockSession => {
      const profile = PROFILES[type]
      const sessionId = `${id}-${day}`
      const seconds = givenSeconds ?? Math.round(km * (profile.secondsPerKm + jitter(week, day)))
      const climbM = Math.round(km * profile.climbPerKm)
      const detail = buildActivity({
        id: sessionId,
        type,
        km,
        seconds,
        climbM,
        zones: profile.zones,
      })
      return {
        id: sessionId,
        weekId: id,
        weekNumber: week,
        date: addDays(monday, day),
        startTime: startTimeOf(week, day, type),
        type,
        ...classify(type, detail, km, climbM, averageKm),
        km,
        seconds,
        avgHr: detail.avgHr,
        climbM,
        zones: detail.zones,
        detail,
      }
    })
    built.push({ id, number: week, monday, goalKm, sessions })
  }
  return built
}

const WEEKS = buildWeeks().reverse()

/** Weeks of the Semaines mockup, most recent first. */
export const weeksFixture = {
  defaultGoalKm: 45,
  race: {
    name: 'Semi-marathon',
    date: '2027-01-17',
    goalSeconds: 5340,
    predictedSeconds: 5440,
  },
  weeks: WEEKS,
}

const SESSIONS = new Map(WEEKS.flatMap((week) => week.sessions.map((s) => [s.id, s] as const)))

export const findSession = (id: string): MockSession | undefined => SESSIONS.get(id)

export const homeFixture = {
  /** The current week, whose days and last session the home screen shows. */
  week: WEEKS[0],
  todayIndex: 6,
  race: weeksFixture.race,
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
}
