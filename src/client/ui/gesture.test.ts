import { describe, expect, it } from 'vitest'
import {
  isAtRest,
  nearest,
  rubberBand,
  type SpringState,
  springStep,
  VelocityTracker,
} from './gesture'

function run(from: number, to: number, velocity = 0) {
  let state: SpringState = { position: from, velocity }
  let time = 0
  let overshoot = 0
  while (!isAtRest(state, to) && time < 3) {
    state = springStep(state, to, 1 / 60)
    time += 1 / 60
    overshoot = Math.max(overshoot, Math.sign(to - from) * (state.position - to))
  }
  return { time, overshoot }
}

describe('springStep', () => {
  it('settles a sheet move in well under half a second, without visible overshoot', () => {
    const { time, overshoot } = run(800, 300)
    expect(time).toBeLessThan(0.5)
    expect(overshoot).toBeLessThan(1)
  })

  it('carries the release velocity without exploding', () => {
    const { time, overshoot } = run(400, 0, -3000)
    expect(time).toBeLessThan(0.6)
    expect(overshoot).toBeLessThan(8)
  })

  it('does not depend on the frame rate', () => {
    const at60 = springStep({ position: 500, velocity: 0 }, 0, 1 / 60)
    const at120 = springStep(springStep({ position: 500, velocity: 0 }, 0, 1 / 120), 0, 1 / 120)
    expect(at120.position).toBeCloseTo(at60.position, 0)
  })
})

describe('rubberBand', () => {
  it('follows at first, then resists, and never passes the limit', () => {
    expect(rubberBand(0, 40)).toBe(0)
    expect(rubberBand(10, 40)).toBeGreaterThan(4)
    expect(rubberBand(1000, 40)).toBeLessThan(40)
  })
})

describe('nearest', () => {
  it('picks the closest position', () => {
    const positions = { full: 0, half: 300, closed: 800 }
    expect(nearest(120, positions)).toBe('full')
    expect(nearest(500, positions)).toBe('half')
    expect(nearest(600, positions)).toBe('closed')
  })
})

describe('VelocityTracker', () => {
  it('measures the last 80 ms of the drag', () => {
    const tracker = new VelocityTracker()
    tracker.add(0, 0)
    tracker.add(100, 0)
    tracker.add(150, 30)
    tracker.add(200, 80)
    // Only the samples from 150 to 200 ms remain: 50 px in 50 ms.
    expect(tracker.velocity()).toBe(1000)
  })

  it('is zero without movement in time', () => {
    const tracker = new VelocityTracker()
    tracker.add(10, 5)
    expect(tracker.velocity()).toBe(0)
  })
})
