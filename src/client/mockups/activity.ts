import type { SessionType } from '#/domain/session-type'

/**
 * Fictitious detail of a session for the M1 mockups (D-060): samples every 50 m, laps and route,
 * generated from the session's totals. Deterministic (seeded by the session id) and consistent:
 * distance, time and climb add up exactly, and the time in each HR zone follows the requested
 * shares. Not real data (D-033).
 */

/** Zone floors of the fictitious watch, Z1 to Z5, in bpm (Garmin gives floors only, H-06). */
export const HR_ZONE_FLOORS = [96, 121, 152, 163, 175] as const
/** EF limit: the top of zone 2 (D-029), i.e. the floor of zone 3. */
export const EF_LIMIT_BPM = HR_ZONE_FLOORS[2]
/** Heart rate range drawn in each zone; the runner rarely goes below 105 bpm while running. */
const HR_DRAWN = [
  [105, 121],
  [121, 152],
  [152, 163],
  [163, 175],
  [175, 186],
] as const

const STEP_M = 50
const STEPS_PER_KM = 1000 / STEP_M
/** Heart rate follows the effort with a lag, in seconds: it rises faster than it falls. */
const HR_RISE_S = 30
const HR_FALL_S = 60
/** Cardiac drift over a whole session, in units of relative effort. */
const HR_DRIFT = 0.12

export type LapKind = 'auto' | 'warmup' | 'active' | 'rest' | 'cooldown'

export interface Lap {
  kind: LapKind
  /** Kilometre of an automatic lap, repetition of an active one, 0 otherwise. */
  number: number
  km: number
  seconds: number
  avgHr: number
}

export interface Sample {
  /** Distance at the end of the 50 m sample. */
  km: number
  seconds: number
  secondsPerKm: number
  hr: number
  /** Altitude at the end of the sample. */
  altitudeM: number
  spm: number
}

export type Structure =
  | { kind: 'intervals'; reps: number; repM: number }
  | { kind: 'threshold'; blocks: number; blockKm: number }

export interface ActivityInput {
  id: string
  type: SessionType
  km: number
  seconds: number
  climbM: number
  /** Share of the time to spend in each HR zone, Z1 to Z5. */
  zones: readonly number[]
}

export interface ActivityDetail {
  samples: Sample[]
  /** Laps as the watch recorded them: the steps of a structured session, else 1 km auto laps. */
  laps: Lap[]
  /** One lap per kilometre, the last one shorter. */
  splits: Lap[]
  /** Set for a structured session (FIT workout steps, business-rules.md §3). */
  structure: Structure | null
  /** Route in metres, east and north of an arbitrary origin; one point per sample boundary. */
  route: { x: number; y: number }[]
  /** Altitude at the start, the route's other end being in `samples`. */
  startAltitudeM: number
  avgHr: number
  maxHr: number
  spm: number
  /** Share of the time in each HR zone, measured on the generated heart rate. */
  zones: number[]
}

/** Small seeded generator (mulberry32 on an FNV-1a hash), so that every reload draws the same. */
function seeded(text: string): () => number {
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619)
  let state = hash >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

interface Segment {
  kind: LapKind
  steps: number
  /** Speed relative to the others; the whole is scaled to the session's time. */
  speed: number
  number: number
}

/** Steps of a structured session; any other session is one segment, split into 1 km laps. */
function planOf(
  type: SessionType,
  steps: number,
  random: () => number,
): { segments: Segment[]; structure: Structure | null } {
  const warmup = (2 + (random() < 0.5 ? 0 : 0.5)) * STEPS_PER_KM
  const minCooldown = 1.5 * STEPS_PER_KM
  const steady = {
    segments: [{ kind: 'auto' as const, steps, speed: 1, number: 0 }],
    structure: null,
  }

  let scheme: { work: number; rest: number; count: number; speed: number; restSpeed: number }
  let structure: Structure
  if (type === 'intervals') {
    const options = [
      { work: 400, rest: 200, speed: 1.32 },
      { work: 800, rest: 400, speed: 1.24 },
      { work: 1000, rest: 400, speed: 1.2 },
    ]
    const option = options[Math.floor(random() * options.length)]
    const work = option.work / STEP_M
    const rest = option.rest / STEP_M
    const count = Math.min(12, Math.floor((steps - warmup - minCooldown + rest) / (work + rest)))
    scheme = { work, rest, count, speed: option.speed, restSpeed: 0.68 }
    structure = { kind: 'intervals', reps: count, repM: option.work }
  } else if (type === 'threshold') {
    const blockKm = steps >= 14 * STEPS_PER_KM ? 3 : 2
    const work = blockKm * STEPS_PER_KM
    const rest = 0.6 * STEPS_PER_KM
    const count = Math.min(4, Math.floor((steps - warmup - minCooldown + rest) / (work + rest)))
    scheme = { work, rest, count, speed: 1.12, restSpeed: 0.8 }
    structure = { kind: 'threshold', blocks: count, blockKm }
  } else {
    return steady
  }
  if (scheme.count < 1) return steady

  const segments: Segment[] = [{ kind: 'warmup', steps: warmup, speed: 0.9, number: 0 }]
  for (let rep = 1; rep <= scheme.count; rep++) {
    if (rep > 1)
      segments.push({ kind: 'rest', steps: scheme.rest, speed: scheme.restSpeed, number: 0 })
    segments.push({ kind: 'active', steps: scheme.work, speed: scheme.speed, number: rep })
  }
  const used = segments.reduce((sum, segment) => sum + segment.steps, 0)
  segments.push({ kind: 'cooldown', steps: steps - used, speed: 0.88, number: 0 })
  return { segments, structure }
}

/** Closed altitude profile (the route is a loop), scaled so that its climb is `climbM`. */
function altitudesOf(type: SessionType, steps: number, climbM: number, random: () => number) {
  const harmonics =
    type === 'hills'
      ? [
          { k: 1, a: 0.4 },
          { k: 2, a: 0.25 },
          // A hill roughly every 1.1 km, climbed again and again.
          { k: Math.max(3, Math.round(steps / STEPS_PER_KM / 1.1)), a: 1 },
        ]
      : [1, 2, 3, 5].map((k, i) => ({ k, a: (0.3 + 0.7 * random()) / (i + 1) }))
  const phases = harmonics.map(() => random() * 2 * Math.PI)
  const raw = Array.from({ length: steps + 1 }, (_, i) =>
    harmonics.reduce(
      (sum, { k, a }, h) => sum + a * Math.sin((2 * Math.PI * k * i) / steps + phases[h]),
      0,
    ),
  )
  let climb = 0
  for (let i = 1; i <= steps; i++) climb += Math.max(0, raw[i] - raw[i - 1])
  const scale = climb > 0 ? climbM / climb : 0
  const low = Math.min(...raw) * scale
  const base = 20 + 30 * random()
  return raw.map((value) => base + value * scale - low)
}

/** Heart rate whose time distribution follows the zone shares (piecewise uniform in each zone). */
function heartRateAt(quantile: number, shares: readonly number[]): number {
  let below = 0
  let last: number = HR_DRAWN[0][0]
  for (let zone = 0; zone < HR_DRAWN.length; zone++) {
    const share = shares[zone] ?? 0
    if (share <= 0) continue
    const [low, high] = HR_DRAWN[zone]
    if (quantile <= below + share) return low + ((quantile - below) / share) * (high - low)
    below += share
    last = high
  }
  return last
}

/** Zone of a heart rate, 0 for Z1 (anything below the floor of Z2). */
export function zoneOf(hr: number): number {
  let zone = 0
  for (let z = 1; z < HR_ZONE_FLOORS.length; z++) if (hr >= HR_ZONE_FLOORS[z]) zone = z
  return zone
}

/** A loop route: star-shaped closed curve, stretched and turned, with the session's length. */
function routeOf(steps: number, random: () => number) {
  const a2 = 0.12 + 0.15 * random()
  const a3 = 0.05 + 0.12 * random()
  const p2 = random() * 2 * Math.PI
  const p3 = random() * 2 * Math.PI
  const stretch = 1 + 0.6 * random()
  const turn = random() * Math.PI
  const POINTS = 720
  const raw = Array.from({ length: POINTS + 1 }, (_, j) => {
    const theta = (2 * Math.PI * j) / POINTS
    const r = 1 + a2 * Math.sin(2 * theta + p2) + a3 * Math.sin(3 * theta + p3)
    const x = r * Math.cos(theta) * stretch
    const y = r * Math.sin(theta)
    return {
      x: x * Math.cos(turn) - y * Math.sin(turn),
      y: x * Math.sin(turn) + y * Math.cos(turn),
    }
  })
  const lengths = [0]
  for (let j = 1; j < raw.length; j++) {
    lengths.push(lengths[j - 1] + Math.hypot(raw[j].x - raw[j - 1].x, raw[j].y - raw[j - 1].y))
  }
  const scale = (steps * STEP_M) / lengths[lengths.length - 1]
  const route: { x: number; y: number }[] = []
  let j = 1
  for (let i = 0; i <= steps; i++) {
    const target = (i * STEP_M) / scale
    while (j < lengths.length - 1 && lengths[j] < target) j++
    const span = lengths[j] - lengths[j - 1]
    const f = span > 0 ? clamp((target - lengths[j - 1]) / span, 0, 1) : 0
    route.push({
      x: (raw[j - 1].x + f * (raw[j].x - raw[j - 1].x)) * scale,
      y: (raw[j - 1].y + f * (raw[j].y - raw[j - 1].y)) * scale,
    })
  }
  return route
}

function lapOf(
  samples: readonly Sample[],
  from: number,
  to: number,
  kind: LapKind,
  number: number,
) {
  let seconds = 0
  let beats = 0
  for (let i = from; i < to; i++) {
    seconds += samples[i].seconds
    beats += samples[i].hr * samples[i].seconds
  }
  return {
    kind,
    number,
    km: ((to - from) * STEP_M) / 1000,
    seconds,
    avgHr: Math.round(beats / seconds),
  }
}

export function buildActivity({
  id,
  type,
  km,
  seconds,
  climbM,
  zones,
}: ActivityInput): ActivityDetail {
  const random = seeded(id)
  const steps = Math.round(km * STEPS_PER_KM)
  const { segments, structure } = planOf(type, steps, random)
  const altitudes = altitudesOf(type, steps, climbM, random)

  // Relative speed and effort of each step: plan, slow noise, fatigue or negative split, slope.
  const speed: number[] = []
  const effort: number[] = []
  let noise = 0
  let step = 0
  for (const segment of segments) {
    for (let s = 0; s < segment.steps; s++, step++) {
      noise = 0.85 * noise + 0.012 * (random() + random() + random() - 1.5)
      const progress = step / steps
      const trend =
        type === 'long' ? 1 - 0.04 * progress : type === 'race' ? 0.985 + 0.03 * progress : 1
      const grade = (altitudes[step + 1] - altitudes[step]) / STEP_M
      const intended = segment.speed * (1 + noise) * trend
      speed.push(intended * clamp(1 - 1.5 * grade, 0.8, 1.1))
      effort.push(intended + 1.2 * grade)
    }
  }

  // Times scaled so that they add up to the session's time.
  const relative = speed.map((v) => STEP_M / v)
  const total = relative.reduce((sum, t) => sum + t, 0)
  const times = relative.map((t) => (t * seconds) / total)

  // Heart rate: the effort, lagged and drifting, then mapped onto the zone shares by time.
  const raw: number[] = []
  let lagged = 0.55
  let elapsed = 0
  for (let i = 0; i < steps; i++) {
    elapsed += times[i]
    const lag = effort[i] > lagged ? HR_RISE_S : HR_FALL_S
    lagged += (1 - Math.exp(-times[i] / lag)) * (effort[i] - lagged)
    raw.push(lagged + (HR_DRIFT * elapsed) / seconds)
  }
  const order = raw.map((_, i) => i).sort((a, b) => raw[a] - raw[b])
  const hr: number[] = new Array(steps)
  let before = 0
  for (const i of order) {
    hr[i] = Math.round(heartRateAt((before + times[i] / 2) / seconds, zones))
    before += times[i]
  }

  const samples: Sample[] = times.map((t, i) => {
    const kmh = ((STEP_M / t) * 3600) / 1000
    return {
      km: ((i + 1) * STEP_M) / 1000,
      seconds: t,
      secondsPerKm: (t * 1000) / STEP_M,
      hr: hr[i],
      altitudeM: altitudes[i + 1],
      spm: Math.round(135 + 3.6 * kmh + (random() - 0.5) * 2),
    }
  })

  const laps: Lap[] = []
  let from = 0
  for (const segment of segments) {
    if (segment.kind === 'auto') break
    laps.push(lapOf(samples, from, from + segment.steps, segment.kind, segment.number))
    from += segment.steps
  }
  const splits: Lap[] = []
  for (let start = 0, n = 1; start < steps; start += STEPS_PER_KM, n++) {
    splits.push(lapOf(samples, start, Math.min(steps, start + STEPS_PER_KM), 'auto', n))
  }

  const zoneSeconds = [0, 0, 0, 0, 0]
  let beats = 0
  let strides = 0
  for (const sample of samples) {
    zoneSeconds[zoneOf(sample.hr)] += sample.seconds
    beats += sample.hr * sample.seconds
    strides += sample.spm * sample.seconds
  }

  return {
    samples,
    laps: structure ? laps : splits,
    splits,
    structure,
    route: routeOf(steps, random),
    startAltitudeM: altitudes[0],
    avgHr: Math.round(beats / seconds),
    maxHr: Math.max(...hr),
    spm: Math.round(strides / seconds),
    zones: zoneSeconds.map((s) => s / seconds),
  }
}
