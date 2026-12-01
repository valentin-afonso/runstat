/**
 * Synthetic FIT shaped like a Garmin running file, for timing the on-device decoder without real
 * data (H-26): one 58-byte record with the 26 fields a Forerunner writes, plus two small messages
 * the decoder skips, every second. Values are invented. Spike code: removed with the diagnostics
 * page at the end of M0 (it borrows the test FIT writer).
 */
import { MESG } from '#/domain/fit/profile'
import {
  BT,
  type FieldSpec,
  FitWriter,
  fitTime,
  s8,
  s32,
  u8,
  u16,
  u32,
} from '#/domain/fit/testing/fit-writer'

/** Record layout of a real Forerunner file (field numbers, sizes and base types only). */
const RECORD_FIELDS: FieldSpec[] = [
  { num: 253, size: 4, baseType: BT.uint32 }, // timestamp
  { num: 0, size: 4, baseType: BT.sint32 }, // position_lat
  { num: 1, size: 4, baseType: BT.sint32 }, // position_long
  { num: 5, size: 4, baseType: BT.uint32 }, // distance
  { num: 29, size: 4, baseType: BT.uint32 },
  { num: 73, size: 4, baseType: BT.uint32 }, // enhanced_speed
  { num: 78, size: 4, baseType: BT.uint32 }, // enhanced_altitude
  { num: 140, size: 4, baseType: BT.uint32 },
  ...[7, 39, 40, 41, 83, 84, 85, 87].map((num) => ({ num, size: 2, baseType: BT.uint16 })),
  { num: 3, size: 1, baseType: BT.uint8 }, // heart_rate
  { num: 4, size: 1, baseType: BT.uint8 }, // cadence
  { num: 42, size: 1, baseType: BT.enum },
  { num: 53, size: 1, baseType: BT.uint8 }, // fractional_cadence
  { num: 90, size: 1, baseType: BT.sint8 },
  { num: 107, size: 1, baseType: BT.enum },
  ...[134, 135, 136, 143].map((num) => ({ num, size: 1, baseType: BT.uint8 })),
]

const SEMICIRCLES_PER_DEGREE = 2 ** 31 / 180
const START = fitTime(new Date('2026-06-01T06:00:00Z'))

export function garminLikeRunFit(seconds = 3600): Uint8Array {
  const writer = new FitWriter()
    .definition(0, MESG.FILE_ID, [
      { num: 0, size: 1, baseType: BT.enum },
      { num: 1, size: 2, baseType: BT.uint16 },
      { num: 4, size: 4, baseType: BT.uint32 },
    ])
    .data(0, u8(4), u16(255), u32(START)) // activity, manufacturer "development"
    .definition(1, MESG.RECORD, RECORD_FIELDS)
    .definition(2, 160, [
      { num: 253, size: 4, baseType: BT.uint32 },
      { num: 0, size: 4, baseType: BT.uint32 },
    ])
    .definition(3, 233, [{ num: 2, size: 4, baseType: BT.uint32 }])

  let distance = 0
  for (let i = 0; i < seconds; i++) {
    const speed = 3 + 0.3 * Math.sin(i / 120) // m/s
    distance += speed
    const latitude = 45 + (distance / 111_320) * Math.cos(i / 900)
    const longitude = 5 + (distance / 78_850) * Math.sin(i / 900)
    const altitude = 300 + 20 * Math.sin(i / 600)
    writer.data(
      1,
      u32(START + i),
      s32(Math.round(latitude * SEMICIRCLES_PER_DEGREE)),
      s32(Math.round(longitude * SEMICIRCLES_PER_DEGREE)),
      u32(Math.round(distance * 100)),
      u32(i * 250),
      u32(Math.round(speed * 1000)),
      u32(Math.round((altitude + 500) * 5)),
      u32(0),
      ...Array.from({ length: 8 }, () => u16(0)),
      u8(140 + (i % 20)),
      u8(85),
      u8(0),
      u8(64),
      s8(0),
      u8(0),
      u8(0),
      u8(0),
      u8(0),
      u8(0),
    )
    writer.data(2, u32(START + i), u32(i))
    writer.data(3, u32(i))
  }
  return writer.build()
}
