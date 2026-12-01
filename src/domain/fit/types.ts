/** Sentinel for a missing position in the semicircle columns (the FIT invalid value for sint32). */
export const NO_POSITION = 0x7fffffff

/**
 * Per-second samples of the `record` messages, as columns (struct of arrays). Every column has
 * `length` elements. Missing values: NaN for floats, 0 for heart rate, NO_POSITION for positions.
 * The columns are views into one shared, larger buffer: copy a column (`slice()`) before
 * transferring or storing its `.buffer`.
 */
export interface FitRecords {
  readonly length: number
  /** Unix time, seconds (UTC). */
  readonly timestamp: Uint32Array
  /** Cumulative distance, metres. */
  readonly distance: Float64Array
  /** Speed, m/s (`enhanced_speed` preferred over `speed`). */
  readonly speed: Float32Array
  /** Heart rate, bpm. */
  readonly heartRate: Uint8Array
  /**
   * Cadence exactly as written by the device, rpm, `fractional_cadence` included. For running it
   * counts one leg: steps per minute = 2 × cadence (H-17, verified against Garmin Connect).
   */
  readonly cadence: Float32Array
  /** Altitude, metres (`enhanced_altitude` preferred over `altitude`). */
  readonly altitude: Float32Array
  /** Latitude and longitude in semicircles (see `semicirclesToDegrees`). */
  readonly latitude: Int32Array
  readonly longitude: Int32Array
}

export interface FitFileId {
  type?: number
  manufacturer?: number
  product?: number
  /** Unix time, seconds. */
  timeCreated?: number
}

/** Session summary. Times are Unix seconds; durations seconds; distances metres; speeds m/s. */
export interface FitSession {
  startTime?: number
  endTime?: number
  sport?: number
  subSport?: number
  totalElapsedTime?: number
  totalTimerTime?: number
  totalDistance?: number
  avgSpeed?: number
  maxSpeed?: number
  avgHeartRate?: number
  maxHeartRate?: number
  /** rpm, fractional part included (see FitRecords.cadence). */
  avgCadence?: number
  maxCadence?: number
  totalAscent?: number
  totalDescent?: number
  totalTrainingEffect?: number
  totalAnaerobicTrainingEffect?: number
  numLaps?: number
  totalCycles?: number
}

export interface FitLap {
  index?: number
  startTime?: number
  endTime?: number
  totalElapsedTime?: number
  totalTimerTime?: number
  totalDistance?: number
  avgSpeed?: number
  maxSpeed?: number
  avgHeartRate?: number
  maxHeartRate?: number
  avgCadence?: number
  maxCadence?: number
  totalAscent?: number
  totalDescent?: number
  /** `intensity` enum (INTENSITY). */
  intensity?: number
  lapTrigger?: number
  /** Index of the workout step this lap belongs to (structured workouts, H-22). */
  workoutStepIndex?: number
}

export interface FitWorkout {
  name?: string
  sport?: number
  subSport?: number
  numValidSteps?: number
}

/** Workout step with raw FIT values (their unit depends on durationType / targetType). */
export interface FitWorkoutStep {
  index?: number
  name?: string
  durationType?: number
  durationValue?: number
  targetType?: number
  targetValue?: number
  customTargetValueLow?: number
  customTargetValueHigh?: number
  intensity?: number
}

export type FitValue = number | string | number[]

/** Undocumented message 140, kept raw for discovery (H-04). */
export interface FitMessage140 {
  fields: Record<number, FitValue>
  /** VO2max derived from field 7 (max MET × 65536) × 3.5 — community hypothesis, not documented. */
  vo2maxCandidate?: number
}

export interface FitDecodeInfo {
  protocolVersion: number
  profileVersion: number
  /** Number of FIT files in the input (activity files are normally not chained). */
  fileCount: number
  /** Data messages read (all types). */
  messageCount: number
  /** True when the data section ends before its declared size (interrupted file). */
  truncated: boolean
  /** CRC check result, or null when not requested / not possible. */
  crcValid: boolean | null
  /** Count of data messages per global message number, when `inventory` is requested. */
  inventory?: Record<number, number>
}

export interface FitActivity {
  fileId?: FitFileId
  sessions: FitSession[]
  laps: FitLap[]
  records: FitRecords
  workout?: FitWorkout
  workoutSteps: FitWorkoutStep[]
  message140: FitMessage140[]
  info: FitDecodeInfo
}

export interface FitDecodeOptions {
  /** Verify the file CRC (costs one extra pass over the bytes). Default: false. */
  verifyCrc?: boolean
  /** Count data messages per global message number. Default: false. */
  inventory?: boolean
}
