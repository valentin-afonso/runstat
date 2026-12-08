import { describe, expect, it } from 'vitest'
import { type ActivityInput, buildActivity, zoneOf } from './activity'

const longRun: ActivityInput = {
  id: '2026-W49-6',
  type: 'long',
  km: 18.3,
  seconds: 6277,
  climbM: 165,
  zones: [0.06, 0.74, 0.17, 0.03, 0],
}

const intervals: ActivityInput = {
  id: '2026-W49-2',
  type: 'intervals',
  km: 10.2,
  seconds: 3185,
  climbM: 51,
  zones: [0.1, 0.38, 0.14, 0.2, 0.18],
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

describe('buildActivity', () => {
  it('adds up to the session totals', () => {
    for (const input of [longRun, intervals]) {
      const activity = buildActivity(input)
      expect(activity.samples).toHaveLength(Math.round(input.km * 20))
      expect(sum(activity.samples.map((s) => s.seconds))).toBeCloseTo(input.seconds, 6)
      expect(activity.samples.at(-1)?.km).toBeCloseTo(input.km, 9)
      for (const laps of [activity.laps, activity.splits]) {
        expect(sum(laps.map((lap) => lap.km))).toBeCloseTo(input.km, 9)
        expect(sum(laps.map((lap) => lap.seconds))).toBeCloseTo(input.seconds, 6)
      }
      let climb = 0
      let previous = activity.startAltitudeM
      for (const sample of activity.samples) {
        climb += Math.max(0, sample.altitudeM - previous)
        previous = sample.altitudeM
      }
      expect(climb).toBeCloseTo(input.climbM, 6)
      // A loop: the route and the altitude end where they started.
      expect(previous).toBeCloseTo(activity.startAltitudeM, 6)
      expect(activity.route).toHaveLength(activity.samples.length + 1)
    }
  })

  it('follows the requested time in each HR zone', () => {
    const activity = buildActivity(longRun)
    activity.zones.forEach((share, zone) => {
      expect(Math.abs(share - longRun.zones[zone])).toBeLessThan(0.02)
    })
    expect(sum(activity.zones)).toBeCloseTo(1, 9)
  })

  it('records the steps of a structured session as laps, faster on the efforts', () => {
    const activity = buildActivity(intervals)
    expect(activity.structure?.kind).toBe('intervals')
    const kinds = activity.laps.map((lap) => lap.kind)
    expect(kinds[0]).toBe('warmup')
    expect(kinds.at(-1)).toBe('cooldown')
    const active = activity.laps.filter((lap) => lap.kind === 'active')
    expect(active).toHaveLength(
      activity.structure?.kind === 'intervals' ? activity.structure.reps : 0,
    )
    const pace = (lap: { km: number; seconds: number }) => lap.seconds / lap.km
    const rests = activity.laps.filter((lap) => lap.kind === 'rest')
    expect(Math.max(...active.map(pace))).toBeLessThan(Math.min(...rests.map(pace)))
    expect(activity.splits).toHaveLength(11)
  })

  it('splits a steady session into 1 km laps', () => {
    const activity = buildActivity(longRun)
    expect(activity.structure).toBeNull()
    expect(activity.laps).toHaveLength(19)
    expect(activity.laps.at(-1)?.km).toBeCloseTo(0.3, 9)
  })

  it('draws the same session on every call', () => {
    expect(buildActivity(longRun)).toEqual(buildActivity(longRun))
  })
})

describe('zoneOf', () => {
  it('uses the zone floors, Z1 below the floor of Z2', () => {
    expect(zoneOf(100)).toBe(0)
    expect(zoneOf(151)).toBe(1)
    expect(zoneOf(152)).toBe(2)
    expect(zoneOf(175)).toBe(4)
  })
})
