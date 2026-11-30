/**
 * Deterministic synthetic FIT activity written with the official FIT SDK encoder: a structured
 * interval session (warm-up, 10 × 400 m, cool-down) recorded every second, with laps bound to
 * workout steps. Used as test fixture and benchmark input; contains no real data.
 * Test-only: never imported by application code.
 */
import {
  Encoder,
  type FileIdMesg,
  type LapMesg,
  Profile,
  type RecordMesg,
  type SessionMesg,
  type WorkoutMesg,
  type WorkoutStepMesg,
} from '@garmin/fitsdk'

export interface SyntheticRunOptions {
  /** Total duration in seconds (the cool-down stretches to fill it). Default 3600. */
  seconds?: number
  seed?: number
  start?: Date
}

interface Step {
  intensity: 'warmup' | 'interval' | 'recovery' | 'cooldown'
  /** Seconds or metres, depending on `by`. */
  length: number
  by: 'time' | 'distance'
  stepIndex: number
  speed: number
  heartRate: number
}

/** mulberry32: small seeded PRNG, enough for reproducible noise. */
function prng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SEMICIRCLES_PER_DEGREE = 2 ** 31 / 180
const METRES_PER_DEGREE_LAT = 111_320

export function syntheticRunFit(options: SyntheticRunOptions = {}): Uint8Array {
  const totalSeconds = options.seconds ?? 3600
  const random = prng(options.seed ?? 42)
  const start = options.start ?? new Date('2026-06-01T06:00:00Z')
  const at = (second: number) => new Date(start.getTime() + second * 1000)

  const encoder = new Encoder()
  const fileId: FileIdMesg = {
    type: 'activity',
    manufacturer: 'development',
    product: 0,
    timeCreated: start,
  }
  encoder.onMesg(Profile.MesgNum.FILE_ID, fileId)
  const workout: WorkoutMesg = { wktName: '10x400', sport: 'running', numValidSteps: 5 }
  encoder.onMesg(Profile.MesgNum.WORKOUT, workout)
  const workoutSteps: WorkoutStepMesg[] = [
    { messageIndex: 0, durationType: 'time', durationValue: 1_200_000, intensity: 'warmup' },
    {
      messageIndex: 1,
      durationType: 'distance',
      durationValue: 40_000,
      targetType: 'speed',
      targetValue: 0,
      customTargetValueLow: 4_200,
      customTargetValueHigh: 4_600,
      intensity: 'interval',
    },
    { messageIndex: 2, durationType: 'distance', durationValue: 20_000, intensity: 'recovery' },
    { messageIndex: 3, durationType: 'repeatUntilStepsCmplt', durationValue: 1, targetValue: 10 },
    { messageIndex: 4, durationType: 'open', intensity: 'cooldown' },
  ]
  for (const step of workoutSteps) encoder.onMesg(Profile.MesgNum.WORKOUT_STEP, step)

  const steps: Step[] = [
    { intensity: 'warmup', length: 1200, by: 'time', stepIndex: 0, speed: 2.8, heartRate: 138 },
  ]
  for (let rep = 0; rep < 10; rep++) {
    steps.push(
      {
        intensity: 'interval',
        length: 400,
        by: 'distance',
        stepIndex: 1,
        speed: 4.4,
        heartRate: 176,
      },
      {
        intensity: 'recovery',
        length: 200,
        by: 'distance',
        stepIndex: 2,
        speed: 2.4,
        heartRate: 150,
      },
    )
  }
  steps.push({
    intensity: 'cooldown',
    length: Number.POSITIVE_INFINITY,
    by: 'time',
    stepIndex: 4,
    speed: 2.7,
    heartRate: 142,
  })

  let second = 0
  let distance = 0
  let heartRate = 95
  let heading = 0
  let lat = 45.0
  let lng = 5.0
  let sessionAscent = 0
  let previousAltitude = 100
  const sessionHr: number[] = []

  for (const step of steps) {
    if (second >= totalSeconds) break
    const lapStart = second
    const lapStartDistance = distance
    let lapAscent = 0
    let lapHrSum = 0
    let lapHrMax = 0
    let lapCadenceSum = 0
    let samples = 0

    while (second < totalSeconds) {
      const elapsedInLap = second - lapStart
      const coveredInLap = distance - lapStartDistance
      if (step.by === 'time' ? elapsedInLap >= step.length : coveredInLap >= step.length) break

      const speed = Math.max(0.5, step.speed + (random() - 0.5) * 0.2)
      distance += speed
      heartRate += (step.heartRate - heartRate) * 0.05 + (random() - 0.5) * 1.5
      const cadence = 78 + speed * 3 + (random() - 0.5) * 2
      const altitude = 100 + 8 * Math.sin(second / 400)
      if (altitude > previousAltitude) {
        lapAscent += altitude - previousAltitude
        sessionAscent += altitude - previousAltitude
      }
      previousAltitude = altitude
      heading += 0.002
      lat += (Math.cos(heading) * speed) / METRES_PER_DEGREE_LAT
      lng += (Math.sin(heading) * speed) / (METRES_PER_DEGREE_LAT * Math.cos((lat * Math.PI) / 180))

      const hr = Math.round(heartRate)
      const record: RecordMesg = {
        timestamp: at(second),
        positionLat: Math.round(lat * SEMICIRCLES_PER_DEGREE),
        positionLong: Math.round(lng * SEMICIRCLES_PER_DEGREE),
        distance: Math.round(distance * 100) / 100,
        enhancedSpeed: Math.round(speed * 1000) / 1000,
        enhancedAltitude: Math.round(altitude * 5) / 5,
        heartRate: hr,
        cadence: Math.floor(cadence),
        fractionalCadence: Math.floor((cadence % 1) * 128) / 128,
      }
      encoder.onMesg(Profile.MesgNum.RECORD, record)
      lapHrSum += hr
      lapHrMax = Math.max(lapHrMax, hr)
      lapCadenceSum += cadence
      sessionHr.push(hr)
      samples++
      second++
    }

    if (samples === 0) continue
    const lapSeconds = second - lapStart
    const lapDistance = distance - lapStartDistance
    const lap: LapMesg = {
      messageIndex: 0,
      timestamp: at(second),
      startTime: at(lapStart),
      totalElapsedTime: lapSeconds,
      totalTimerTime: lapSeconds,
      totalDistance: Math.round(lapDistance * 100) / 100,
      enhancedAvgSpeed: Math.round((lapDistance / lapSeconds) * 1000) / 1000,
      avgHeartRate: Math.round(lapHrSum / samples),
      maxHeartRate: lapHrMax,
      avgCadence: Math.round(lapCadenceSum / samples),
      totalAscent: Math.round(lapAscent),
      intensity: step.intensity,
      wktStepIndex: step.stepIndex,
    }
    encoder.onMesg(Profile.MesgNum.LAP, lap)
  }

  const session: SessionMesg = {
    messageIndex: 0,
    timestamp: at(second),
    startTime: start,
    sport: 'running',
    subSport: 'street',
    totalElapsedTime: second,
    totalTimerTime: second,
    totalDistance: Math.round(distance * 100) / 100,
    enhancedAvgSpeed: Math.round((distance / second) * 1000) / 1000,
    avgHeartRate: Math.round(sessionHr.reduce((a, b) => a + b, 0) / sessionHr.length),
    maxHeartRate: Math.max(...sessionHr),
    avgCadence: 88,
    totalAscent: Math.round(sessionAscent),
    totalTrainingEffect: 3.8,
    totalAnaerobicTrainingEffect: 2.9,
  }
  encoder.onMesg(Profile.MesgNum.SESSION, session)
  return encoder.close()
}
