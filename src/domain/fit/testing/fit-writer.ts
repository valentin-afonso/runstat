/**
 * Minimal FIT writer for tests: produces the edge cases the FIT SDK encoder never writes
 * (compressed timestamps, big-endian definitions, developer fields, unknown messages, invalid
 * values, truncated files). Test-only: never imported by application code.
 */
import { fitCrc16 } from '#/domain/fit/crc'

/** Base type bytes as written in definition messages (endian-capable types have bit 7 set). */
export const BT = {
  enum: 0x00,
  sint8: 0x01,
  uint8: 0x02,
  sint16: 0x83,
  uint16: 0x84,
  sint32: 0x85,
  uint32: 0x86,
  string: 0x07,
  float32: 0x88,
  uint8z: 0x0a,
  uint16z: 0x8b,
  uint32z: 0x8c,
  byte: 0x0d,
} as const

export interface FieldSpec {
  num: number
  size: number
  baseType: number
}

export interface DeveloperFieldSpec {
  num: number
  size: number
  developerDataIndex: number
}

export class FitWriter {
  private readonly body: number[] = []
  private readonly endianness = new Map<number, boolean>()

  definition(
    localType: number,
    globalNum: number,
    fields: FieldSpec[],
    options: { bigEndian?: boolean; developerFields?: DeveloperFieldSpec[] } = {},
  ): this {
    const bigEndian = options.bigEndian ?? false
    const developer = options.developerFields ?? []
    this.endianness.set(localType, bigEndian)
    this.body.push(0x40 | (developer.length ? 0x20 : 0) | localType, 0, bigEndian ? 1 : 0)
    this.body.push(
      ...(bigEndian ? [globalNum >> 8, globalNum & 0xff] : [globalNum & 0xff, globalNum >> 8]),
    )
    this.body.push(fields.length)
    for (const f of fields) this.body.push(f.num, f.size, f.baseType)
    if (developer.length) {
      this.body.push(developer.length)
      for (const d of developer) this.body.push(d.num, d.size, d.developerDataIndex)
    }
    return this
  }

  /** Data message with a normal header; `fields` are the already-encoded field bytes in order. */
  data(localType: number, ...fields: number[][]): this {
    this.body.push(localType & 0x0f)
    for (const bytes of fields) this.body.push(...bytes)
    return this
  }

  /** Data message with a compressed timestamp header (local types 0-3, 5-bit time offset). */
  compressed(localType: number, timeOffset: number, ...fields: number[][]): this {
    this.body.push(0x80 | ((localType & 0x03) << 5) | (timeOffset & 0x1f))
    for (const bytes of fields) this.body.push(...bytes)
    return this
  }

  isBigEndian(localType: number): boolean {
    return this.endianness.get(localType) ?? false
  }

  /** Complete file: 14-byte header (with header CRC), data, file CRC. */
  build(options: { corruptCrc?: boolean; declaredExtraBytes?: number } = {}): Uint8Array {
    const dataSize = this.body.length + (options.declaredExtraBytes ?? 0)
    const header = new Uint8Array(14)
    const view = new DataView(header.buffer)
    header[0] = 14
    header[1] = 0x20 // protocol 2.0
    view.setUint16(2, 21222, true) // profile 21.222
    view.setUint32(4, dataSize, true)
    header.set([0x2e, 0x46, 0x49, 0x54], 8)
    view.setUint16(12, fitCrc16(header, 0, 12), true)
    const file = new Uint8Array(14 + this.body.length + 2)
    file.set(header)
    file.set(this.body, 14)
    let crc = fitCrc16(file, 0, 14 + this.body.length)
    if (options.corruptCrc) crc ^= 0xffff
    new DataView(file.buffer).setUint16(14 + this.body.length, crc, true)
    return file
  }
}

function encode(size: number, write: (view: DataView) => void): number[] {
  const buffer = new ArrayBuffer(size)
  write(new DataView(buffer))
  return [...new Uint8Array(buffer)]
}

export const u8 = (v: number) => [v & 0xff]
export const s8 = (v: number) => encode(1, (d) => d.setInt8(0, v))
export const u16 = (v: number, bigEndian = false) => encode(2, (d) => d.setUint16(0, v, !bigEndian))
export const u32 = (v: number, bigEndian = false) => encode(4, (d) => d.setUint32(0, v, !bigEndian))
export const s32 = (v: number, bigEndian = false) => encode(4, (d) => d.setInt32(0, v, !bigEndian))
export const str = (value: string, size: number) => {
  const bytes = [...new TextEncoder().encode(value)].slice(0, size - 1)
  return [...bytes, ...new Array(size - bytes.length).fill(0)]
}

/** FIT timestamp (seconds since 1989-12-31) for a JS date. */
export function fitTime(date: Date): number {
  return Math.round(date.getTime() / 1000) - 631_065_600
}
