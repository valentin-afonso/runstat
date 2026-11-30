/**
 * Subset of the FIT profile used by the decoder (FIT SDK 21.x). Values were checked against
 * `@garmin/fitsdk` Profile on 2026-11-30.
 */

/** Seconds between the Unix epoch and the FIT epoch (1989-12-31T00:00:00Z). */
export const FIT_EPOCH_OFFSET_S = 631_065_600

export const MESG = {
  FILE_ID: 0,
  SESSION: 18,
  LAP: 19,
  RECORD: 20,
  WORKOUT: 26,
  WORKOUT_STEP: 27,
  /** Undocumented. Community reverse engineering: field 7 = max MET × 65536, VO2max = MET × 3.5 (H-04). */
  UNDOCUMENTED_140: 140,
} as const

/** Field number shared by every message type for its timestamp. */
export const TIMESTAMP_FIELD = 253
/** Field number shared by every message type for its index. */
export const MESSAGE_INDEX_FIELD = 254

export const RECORD_FIELD = {
  positionLat: 0,
  positionLong: 1,
  altitude: 2,
  heartRate: 3,
  cadence: 4,
  distance: 5,
  speed: 6,
  fractionalCadence: 53,
  enhancedSpeed: 73,
  enhancedAltitude: 78,
} as const

export const SESSION_FIELD = {
  startTime: 2,
  sport: 5,
  subSport: 6,
  totalElapsedTime: 7,
  totalTimerTime: 8,
  totalDistance: 9,
  totalCycles: 10,
  avgSpeed: 14,
  maxSpeed: 15,
  avgHeartRate: 16,
  maxHeartRate: 17,
  avgCadence: 18,
  maxCadence: 19,
  totalAscent: 22,
  totalDescent: 23,
  totalTrainingEffect: 24,
  numLaps: 26,
  avgFractionalCadence: 92,
  enhancedAvgSpeed: 124,
  enhancedMaxSpeed: 125,
  totalAnaerobicTrainingEffect: 137,
} as const

export const LAP_FIELD = {
  startTime: 2,
  totalElapsedTime: 7,
  totalTimerTime: 8,
  totalDistance: 9,
  avgSpeed: 13,
  maxSpeed: 14,
  avgHeartRate: 15,
  maxHeartRate: 16,
  avgCadence: 17,
  maxCadence: 18,
  totalAscent: 21,
  totalDescent: 22,
  intensity: 23,
  lapTrigger: 24,
  wktStepIndex: 71,
  avgFractionalCadence: 80,
  enhancedAvgSpeed: 110,
  enhancedMaxSpeed: 111,
} as const

export const FILE_ID_FIELD = { type: 0, manufacturer: 1, product: 2, timeCreated: 4 } as const

export const WORKOUT_FIELD = { sport: 4, numValidSteps: 6, name: 8, subSport: 11 } as const

export const WORKOUT_STEP_FIELD = {
  name: 0,
  durationType: 1,
  durationValue: 2,
  targetType: 3,
  targetValue: 4,
  customTargetValueLow: 5,
  customTargetValueHigh: 6,
  intensity: 7,
} as const

/** `sport` enum (subset). */
export const SPORT = { generic: 0, running: 1, cycling: 2, walking: 11 } as const

/** `sub_sport` enum (running subset). Treadmill runs are excluded from records and pace/HR maths (D-021). */
export const SUB_SPORT = {
  generic: 0,
  treadmill: 1,
  street: 2,
  trail: 3,
  track: 4,
  indoorRunning: 45,
  virtualActivity: 58,
} as const

/** `intensity` enum, used by laps and workout steps. */
export const INTENSITY = {
  active: 0,
  rest: 1,
  warmup: 2,
  cooldown: 3,
  recovery: 4,
  interval: 5,
  other: 6,
} as const

/** `wkt_step_duration` enum (subset). */
export const WKT_STEP_DURATION = {
  time: 0,
  distance: 1,
  open: 5,
  repeatUntilStepsCmplt: 6,
} as const

/** `wkt_step_target` enum (subset). */
export const WKT_STEP_TARGET = { speed: 0, heartRate: 1, open: 2, cadence: 3 } as const

/** Converts FIT semicircles to decimal degrees. */
export function semicirclesToDegrees(semicircles: number): number {
  return semicircles * (180 / 2 ** 31)
}
