import { describe, expect, it } from 'vitest'
import { garminLikeRunFit } from '#/client/spike/fit-sample'
import { decodeFit } from '#/domain/fit/decoder'
import { MESG } from '#/domain/fit/profile'

describe('garminLikeRunFit (synthetic sample for the on-device decode check)', () => {
  const bytes = garminLikeRunFit(600)
  const activity = decodeFit(bytes, { verifyCrc: true, inventory: true })

  it('has the message mix of a Garmin running file', () => {
    expect(activity.info.crcValid).toBe(true)
    expect(activity.info.inventory).toEqual({
      [MESG.FILE_ID]: 1,
      [MESG.RECORD]: 600,
      160: 600,
      233: 600,
    })
    // ~58-byte records: about the size per second of a real Forerunner file.
    expect(bytes.length / 600).toBeGreaterThan(70)
  })

  it('decodes into plausible running samples', () => {
    const { records } = activity
    expect(records.length).toBe(600)
    expect(records.heartRate[0]).toBe(140)
    expect(records.cadence[0]).toBe(85.5)
    expect(records.speed[0]).toBeCloseTo(3, 3)
    expect(records.distance[599]).toBeGreaterThan(records.distance[0] as number)
    expect((records.timestamp[1] as number) - (records.timestamp[0] as number)).toBe(1)
  })
})
