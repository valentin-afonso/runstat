/**
 * Small physics for the home-made gestures (D-044: no motion library; D-063: sheet and
 * pull-to-refresh are ours, the back swipe is iOS's). Positions in px, velocities in px/s.
 */

export interface SpringState {
  position: number
  velocity: number
}

/** Close to critical damping: settles in about 0.35 s without a visible overshoot, like iOS sheets. */
export const SHEET_SPRING = { stiffness: 400, damping: 40 } as const

const SUBSTEP_S = 1 / 240

/** Advances a damped spring towards `target` by `dt` seconds, in fixed sub-steps (stable at any frame rate). */
export function springStep(
  state: SpringState,
  target: number,
  dt: number,
  { stiffness, damping }: { stiffness: number; damping: number } = SHEET_SPRING,
): SpringState {
  let { position, velocity } = state
  const steps = Math.max(1, Math.ceil(dt / SUBSTEP_S))
  const h = dt / steps
  for (let i = 0; i < steps; i++) {
    velocity += (-stiffness * (position - target) - damping * velocity) * h
    position += velocity * h
  }
  return { position, velocity }
}

export const isAtRest = (state: SpringState, target: number) =>
  Math.abs(state.position - target) < 0.5 && Math.abs(state.velocity) < 20

export function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

interface AnimateOptions {
  from: number
  to: number
  velocity?: number
  onUpdate: (position: number) => void
  onComplete?: () => void
}

/**
 * Runs a spring on animation frames and returns a function that stops it. With reduced motion
 * (D-044), jumps straight to the target.
 */
export function animateSpring({ from, to, velocity = 0, onUpdate, onComplete }: AnimateOptions) {
  if (prefersReducedMotion()) {
    onUpdate(to)
    onComplete?.()
    return () => {}
  }
  let state: SpringState = { position: from, velocity }
  let last: number | null = null
  let frame = 0
  const tick = (now: number) => {
    // A frame late by more than 1/30 s (tab in the background) must not throw the spring out.
    const dt = last === null ? 1 / 60 : Math.min((now - last) / 1000, 1 / 30)
    last = now
    state = springStep(state, to, dt)
    if (isAtRest(state, to)) {
      onUpdate(to)
      onComplete?.()
      return
    }
    onUpdate(state.position)
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}

/** iOS-style resistance past an edge: follows the finger at first, never goes beyond `limit`. */
export function rubberBand(distance: number, limit: number): number {
  return (1 - 1 / ((distance * 0.55) / limit + 1)) * limit
}

/** Key of the position closest to `value`. */
export function nearest<K extends string>(value: number, positions: Record<K, number>): K {
  let best: K | null = null
  for (const key of Object.keys(positions) as K[]) {
    if (best === null || Math.abs(positions[key] - value) < Math.abs(positions[best] - value)) {
      best = key
    }
  }
  if (best === null) throw new Error('nearest: no positions')
  return best
}

/** How far a release carries: the position the gesture is heading to after this many seconds. */
export const PROJECTION_S = 0.2

/** Release velocity from the last moves of a drag (older samples would blur a late flick). */
export class VelocityTracker {
  private samples: { time: number; position: number }[] = []

  add(time: number, position: number) {
    this.samples.push({ time, position })
    while (this.samples.length > 2 && time - this.samples[0].time > 80) this.samples.shift()
  }

  velocity(): number {
    const first = this.samples[0]
    const last = this.samples[this.samples.length - 1]
    if (!first || last.time === first.time) return 0
    return ((last.position - first.position) / (last.time - first.time)) * 1000
  }
}
