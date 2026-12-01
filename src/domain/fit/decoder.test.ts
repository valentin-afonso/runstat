import { Decoder, Stream } from '@garmin/fitsdk'
import { describe, expect, it } from 'vitest'
import { decodeFit, FitDecodeError } from '#/domain/fit/decoder'
import { FIT_EPOCH_OFFSET_S, INTENSITY, MESG, SPORT, SUB_SPORT } from '#/domain/fit/profile'
import { BT, FitWriter, fitTime, s32, str, u8, u16, u32 } from '#/domain/fit/testing/fit-writer'
import { syntheticRunFit } from '#/domain/fit/testing/synthetic-run'
import { NO_POSITION } from '#/domain/fit/types'

type OracleMessage = Record<string, unknown>

/** Official FIT SDK decode with numeric enums and raw FIT timestamps, for field-by-field checks. */
function oracle(bytes: Uint8Array): Record<string, OracleMessage[]> {
  const decoder = new Decoder(Stream.fromByteArray(bytes))
  const { messages, errors } = decoder.read({
    convertTypesToStrings: false,
    convertDateTimesToDates: false,
    includeUnknownData: true,
  })
  expect(errors).toEqual([])
  return messages as unknown as Record<string, OracleMessage[]>
}

const num = (value: unknown) => value as number
const unix = (fitSeconds: unknown) => num(fitSeconds) + FIT_EPOCH_OFFSET_S

describe('decodeFit on a synthetic 1-hour structured run (oracle: @garmin/fitsdk)', () => {
  const bytes = syntheticRunFit({ seconds: 3600 })
  const activity = decodeFit(bytes, { verifyCrc: true, inventory: true })
  const expected = oracle(bytes)

  it('reads the file envelope', () => {
    expect(activity.info.crcValid).toBe(true)
    expect(activity.info.truncated).toBe(false)
    expect(activity.info.fileCount).toBe(1)
    expect(activity.info.inventory?.[MESG.RECORD]).toBe(3600)
    expect(activity.fileId?.manufacturer).toBe(255)
  })

  it('decodes every record exactly like the SDK', () => {
    const records = expected.recordMesgs ?? []
    expect(activity.records.length).toBe(records.length)
    records.forEach((r, i) => {
      expect(activity.records.timestamp[i]).toBe(unix(r.timestamp))
      expect(activity.records.distance[i]).toBe(r.distance)
      expect(activity.records.speed[i]).toBeCloseTo(num(r.enhancedSpeed ?? r.speed), 3)
      expect(activity.records.heartRate[i]).toBe(r.heartRate)
      expect(activity.records.cadence[i]).toBeCloseTo(
        num(r.cadence) + num(r.fractionalCadence ?? 0),
        4,
      )
      expect(activity.records.altitude[i]).toBeCloseTo(num(r.enhancedAltitude ?? r.altitude), 2)
      expect(activity.records.latitude[i]).toBe(r.positionLat)
      expect(activity.records.longitude[i]).toBe(r.positionLong)
    })
  })

  it('decodes laps bound to workout steps', () => {
    const laps = expected.lapMesgs ?? []
    expect(activity.laps).toHaveLength(laps.length)
    expect(laps.length).toBe(22) // warm-up + 10 × (interval + recovery) + cool-down
    laps.forEach((l, i) => {
      const lap = activity.laps[i]
      expect(lap?.startTime).toBe(unix(l.startTime))
      expect(lap?.endTime).toBe(unix(l.timestamp))
      expect(lap?.totalDistance).toBe(l.totalDistance)
      expect(lap?.totalTimerTime).toBe(l.totalTimerTime)
      expect(lap?.avgSpeed).toBeCloseTo(num(l.enhancedAvgSpeed), 3)
      expect(lap?.avgHeartRate).toBe(l.avgHeartRate)
      expect(lap?.maxHeartRate).toBe(l.maxHeartRate)
      expect(lap?.intensity).toBe(l.intensity)
      expect(lap?.workoutStepIndex).toBe(l.wktStepIndex)
    })
    expect(activity.laps.filter((l) => l.intensity === INTENSITY.interval)).toHaveLength(10)
  })

  it('decodes the session summary', () => {
    const s = expected.sessionMesgs?.[0] ?? {}
    const session = activity.sessions[0]
    expect(activity.sessions).toHaveLength(1)
    expect(session?.sport).toBe(SPORT.running)
    expect(session?.subSport).toBe(SUB_SPORT.street)
    expect(session?.startTime).toBe(unix(s.startTime))
    expect(session?.totalDistance).toBe(s.totalDistance)
    expect(session?.totalElapsedTime).toBe(s.totalElapsedTime)
    expect(session?.avgSpeed).toBeCloseTo(num(s.enhancedAvgSpeed), 3)
    expect(session?.avgHeartRate).toBe(s.avgHeartRate)
    expect(session?.totalTrainingEffect).toBeCloseTo(3.8, 5)
    expect(session?.totalAnaerobicTrainingEffect).toBeCloseTo(2.9, 5)
  })

  it('decodes the structured workout (H-22)', () => {
    expect(activity.workout?.name).toBe('10x400')
    expect(activity.workoutSteps).toHaveLength(5)
    const interval = activity.workoutSteps[1]
    expect(interval?.intensity).toBe(INTENSITY.interval)
    expect(interval?.durationValue).toBe(40_000) // 400 m, in centimetres
    expect(interval?.customTargetValueLow).toBe(4_200) // 4.2 m/s, in mm/s
    expect(activity.workoutSteps[3]?.targetValue).toBe(10) // repeat count
  })
})

describe('decodeFit edge cases', () => {
  const t0 = fitTime(new Date('2026-06-01T06:00:00Z'))
  const recordFields = [
    { num: 253, size: 4, baseType: BT.uint32 },
    { num: 3, size: 1, baseType: BT.uint8 },
    { num: 5, size: 4, baseType: BT.uint32 },
  ]

  it('rejects input that is not a FIT file', () => {
    expect(() => decodeFit(new TextEncoder().encode('PK not a fit file'))).toThrow(FitDecodeError)
  })

  it('resolves compressed timestamp headers, including the 5-bit roll-over', () => {
    // The official JS SDK refuses compressed timestamps, so expected values follow the FIT spec.
    const base = t0 - (t0 % 32) + 30 // low 5 bits = 30, to force a roll-over
    const bytes = new FitWriter()
      .definition(0, MESG.RECORD, recordFields)
      .data(0, u32(base), u8(150), u32(1000))
      .definition(1, MESG.RECORD, [{ num: 3, size: 1, baseType: BT.uint8 }])
      .compressed(1, 31, u8(151)) // base + 1
      .compressed(1, 2, u8(152)) // offset < previous low bits: base + 4 (roll-over)
      .compressed(1, 3, u8(153)) // base + 5
      .build()
    const { records } = decodeFit(bytes)
    expect([...records.timestamp]).toEqual(
      [base, base + 1, base + 4, base + 5].map((t) => t + FIT_EPOCH_OFFSET_S),
    )
    expect([...records.heartRate]).toEqual([150, 151, 152, 153])
  })

  it('takes the compressed timestamp reference from skipped messages, ignoring invalid ones', () => {
    const base = t0 - (t0 % 32) // low 5 bits = 0
    const bytes = new FitWriter()
      .definition(0, MESG.RECORD, recordFields)
      .data(0, u32(base), u8(150), u32(1000))
      .definition(1, 999, [{ num: 253, size: 4, baseType: BT.uint32 }]) // unknown, skipped
      .data(1, u32(base + 64)) // valid: becomes the reference
      .data(1, u32(0xffffffff)) // invalid: ignored
      .definition(2, MESG.RECORD, [{ num: 3, size: 1, baseType: BT.uint8 }])
      .compressed(2, 1, u8(151)) // base + 64 + 1
      .build()
    const { records } = decodeFit(bytes)
    expect([...records.timestamp]).toEqual([base, base + 65].map((t) => t + FIT_EPOCH_OFFSET_S))
  })

  it('marks the columns a record definition lacks as missing', () => {
    const bytes = new FitWriter()
      .definition(0, MESG.RECORD, recordFields)
      .data(0, u32(t0), u8(150), u32(1000))
      .build()
    const { records } = decodeFit(bytes)
    expect(records.heartRate[0]).toBe(150)
    expect(records.speed[0]).toBeNaN()
    expect(records.altitude[0]).toBeNaN()
    expect(records.cadence[0]).toBeNaN()
    expect(records.latitude[0]).toBe(NO_POSITION)
    expect(records.longitude[0]).toBe(NO_POSITION)
  })

  it('falls back to a generic read when a record field deviates from the profile type', () => {
    const fields = [
      { num: 253, size: 4, baseType: BT.uint32 },
      { num: 3, size: 2, baseType: BT.uint16 }, // heart_rate is a uint8 in the profile
      { num: 5, size: 4, baseType: BT.uint32 },
      { num: 6, size: 2, baseType: BT.uint16 },
    ]
    const bytes = new FitWriter()
      .definition(0, MESG.RECORD, fields)
      .data(0, u32(t0), u16(151), u32(123_456), u16(0xffff))
      .definition(0, MESG.RECORD, recordFields) // back to the fast path
      .data(0, u32(t0 + 1), u8(152), u32(123_789))
      .build()
    const { records } = decodeFit(bytes)
    const [expected] = oracle(bytes).recordMesgs ?? []
    expect(records.heartRate[0]).toBe(expected?.heartRate)
    expect(records.distance[0]).toBe(expected?.distance)
    expect(records.speed[0]).toBeNaN()
    expect(records.latitude[0]).toBe(NO_POSITION)
    expect([...records.heartRate]).toEqual([151, 152])
    expect([...records.distance]).toEqual([1234.56, 1237.89])
  })

  it('grows the record columns beyond the initial estimate', () => {
    const writer = new FitWriter().definition(0, MESG.RECORD, [
      { num: 253, size: 4, baseType: BT.uint32 },
      { num: 3, size: 1, baseType: BT.uint8 },
    ])
    const count = 5000 // 6-byte messages: far more rows than the size-based estimate
    for (let i = 0; i < count; i++) writer.data(0, u32(t0 + i), u8(100 + (i % 100)))
    const { records } = decodeFit(writer.build())
    expect(records.length).toBe(count)
    expect(records.timestamp[count - 1]).toBe(t0 + count - 1 + FIT_EPOCH_OFFSET_S)
    expect(records.heartRate[0]).toBe(100)
    expect(records.heartRate[count - 1]).toBe(100 + ((count - 1) % 100))
    expect(records.speed[count - 1]).toBeNaN()
    expect(records.latitude[count - 1]).toBe(NO_POSITION)
  })

  it('reads big-endian definitions like the SDK', () => {
    const bytes = new FitWriter()
      .definition(0, MESG.RECORD, recordFields, { bigEndian: true })
      .data(0, u32(t0, true), u8(140), u32(123_456, true))
      .build()
    const { records } = decodeFit(bytes)
    const [expected] = oracle(bytes).recordMesgs ?? []
    expect(records.distance[0]).toBe(1234.56)
    expect(records.distance[0]).toBe(expected?.distance)
    expect(records.timestamp[0]).toBe(unix(expected?.timestamp))
  })

  it('skips developer fields and unknown messages', () => {
    const bytes = new FitWriter()
      .definition(0, 207, [{ num: 3, size: 1, baseType: BT.uint8 }]) // developer_data_id
      .data(0, u8(0))
      .definition(1, 999, [{ num: 0, size: 2, baseType: BT.uint16 }]) // unknown message
      .data(1, u16(7))
      .definition(2, MESG.RECORD, recordFields, {
        developerFields: [{ num: 0, size: 4, developerDataIndex: 0 }],
      })
      .data(2, u32(t0), u8(141), u32(500), [1, 2, 3, 4])
      .data(2, u32(t0 + 1), u8(142), u32(800), [5, 6, 7, 8])
      .build()
    const activity = decodeFit(bytes, { inventory: true })
    expect(activity.records.length).toBe(2)
    expect([...activity.records.heartRate]).toEqual([141, 142])
    expect([...activity.records.distance]).toEqual([5, 8])
    expect(activity.info.inventory).toEqual({ 207: 1, 999: 1, [MESG.RECORD]: 2 })
  })

  it('treats FIT invalid values as missing', () => {
    const bytes = new FitWriter()
      .definition(0, MESG.RECORD, [
        ...recordFields,
        { num: 0, size: 4, baseType: BT.sint32 },
        { num: 1, size: 4, baseType: BT.sint32 },
        { num: 4, size: 1, baseType: BT.uint8 },
      ])
      .data(0, u32(t0), u8(0xff), u32(0xffffffff), s32(0x7fffffff), s32(0x7fffffff), u8(0xff))
      .build()
    const { records } = decodeFit(bytes)
    expect(records.heartRate[0]).toBe(0)
    expect(records.distance[0]).toBeNaN()
    expect(records.speed[0]).toBeNaN()
    expect(records.cadence[0]).toBeNaN()
    expect(records.latitude[0]).toBe(NO_POSITION)
    expect(records.longitude[0]).toBe(NO_POSITION)
  })

  it('prefers enhanced speed and altitude when both are present', () => {
    const bytes = new FitWriter()
      .definition(0, MESG.RECORD, [
        { num: 253, size: 4, baseType: BT.uint32 },
        { num: 73, size: 4, baseType: BT.uint32 }, // enhanced_speed
        { num: 6, size: 2, baseType: BT.uint16 }, // speed, written after on purpose
        { num: 2, size: 2, baseType: BT.uint16 }, // altitude
        { num: 78, size: 4, baseType: BT.uint32 }, // enhanced_altitude
      ])
      .data(0, u32(t0), u32(4_321), u16(1_000), u16(3_000), u32(3_100))
      .build()
    const { records } = decodeFit(bytes)
    expect(records.speed[0]).toBeCloseTo(4.321, 3)
    expect(records.altitude[0]).toBeCloseTo(3_100 / 5 - 500, 3)
  })

  it('extracts the undocumented message 140 (VO2max candidate, H-04)', () => {
    const maxMet = Math.round((52.5 / 3.5) * 65536)
    const bytes = new FitWriter()
      .definition(0, MESG.UNDOCUMENTED_140, [
        { num: 253, size: 4, baseType: BT.uint32 },
        { num: 7, size: 4, baseType: BT.uint32 },
        { num: 4, size: 1, baseType: BT.uint8 },
      ])
      .data(0, u32(t0), u32(maxMet), u8(1))
      .build()
    const [message] = decodeFit(bytes).message140
    expect(message?.vo2maxCandidate).toBeCloseTo(52.5, 3)
    expect(message?.fields[4]).toBe(1)
    const [sdk] = oracle(bytes)['140'] ?? []
    expect(sdk?.[7]).toBe(maxMet) // the SDK exposes unknown fields by number
  })

  it('decodes strings and keeps the workout name', () => {
    const bytes = new FitWriter()
      .definition(0, MESG.WORKOUT, [
        { num: 8, size: 16, baseType: BT.string },
        { num: 4, size: 1, baseType: BT.enum },
      ])
      .data(0, str('Seuil 3x10', 16), u8(1))
      .build()
    expect(decodeFit(bytes).workout).toEqual({ name: 'Seuil 3x10', sport: 1 })
  })

  it('detects a corrupted CRC', () => {
    const writer = new FitWriter()
      .definition(0, MESG.RECORD, recordFields)
      .data(0, u32(t0), u8(150), u32(1000))
    expect(decodeFit(writer.build(), { verifyCrc: true }).info.crcValid).toBe(true)
    expect(decodeFit(writer.build({ corruptCrc: true }), { verifyCrc: true }).info.crcValid).toBe(
      false,
    )
  })

  it('keeps what precedes the end of a truncated file', () => {
    const bytes = new FitWriter()
      .definition(0, MESG.RECORD, recordFields)
      .data(0, u32(t0), u8(150), u32(1000))
      .data(0, u32(t0 + 1), u8(151), u32(1300))
      .build({ declaredExtraBytes: 500 })
    const activity = decodeFit(bytes.subarray(0, bytes.length - 2 - 3))
    expect(activity.info.truncated).toBe(true)
    expect(activity.records.length).toBe(1)
  })

  it('throws on a data message whose local type was never defined', () => {
    const bytes = new FitWriter().data(3, u8(1)).build()
    expect(() => decodeFit(bytes)).toThrow(FitDecodeError)
  })
})
