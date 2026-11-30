import { crc32, deflateRawSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import {
  extractFitFromZip,
  fitBytesFrom,
  isZip,
  listZipEntries,
  ZipError,
} from '#/domain/fit/unzip'

/** Builds a minimal single-entry ZIP archive (the shape of a Garmin activity download). */
function zip(name: string, content: Uint8Array, method: 0 | 8 = 8): Uint8Array {
  const data = method === 8 ? new Uint8Array(deflateRawSync(content)) : content
  const nameBytes = new TextEncoder().encode(name)
  const local = new Uint8Array(30 + nameBytes.length)
  const lv = new DataView(local.buffer)
  lv.setUint32(0, 0x04034b50, true)
  lv.setUint16(8, method, true)
  lv.setUint32(14, crc32(content), true)
  lv.setUint32(18, data.length, true)
  lv.setUint32(22, content.length, true)
  lv.setUint16(26, nameBytes.length, true)
  local.set(nameBytes, 30)
  const central = new Uint8Array(46 + nameBytes.length)
  const cv = new DataView(central.buffer)
  cv.setUint32(0, 0x02014b50, true)
  cv.setUint16(10, method, true)
  cv.setUint32(16, crc32(content), true)
  cv.setUint32(20, data.length, true)
  cv.setUint32(24, content.length, true)
  cv.setUint16(28, nameBytes.length, true)
  cv.setUint32(42, 0, true)
  central.set(nameBytes, 46)
  const end = new Uint8Array(22)
  const ev = new DataView(end.buffer)
  ev.setUint32(0, 0x06054b50, true)
  ev.setUint16(8, 1, true)
  ev.setUint16(10, 1, true)
  ev.setUint32(12, central.length, true)
  ev.setUint32(16, local.length + data.length, true)
  const out = new Uint8Array(local.length + data.length + central.length + end.length)
  out.set(local)
  out.set(data, local.length)
  out.set(central, local.length + data.length)
  out.set(end, local.length + data.length + central.length)
  return out
}

const content = new TextEncoder().encode('.FIT payload '.repeat(200))

describe('unzip', () => {
  it('extracts a deflated .fit entry', async () => {
    const archive = zip('123_ACTIVITY.fit', content)
    expect(isZip(archive)).toBe(true)
    expect(listZipEntries(archive)).toMatchObject([{ name: '123_ACTIVITY.fit', method: 8 }])
    const { name, bytes } = await extractFitFromZip(archive)
    expect(name).toBe('123_ACTIVITY.fit')
    expect(bytes).toEqual(content)
  })

  it('extracts a stored entry', async () => {
    expect((await extractFitFromZip(zip('a.FIT', content, 0))).bytes).toEqual(content)
  })

  it('passes raw FIT bytes through', async () => {
    expect(await fitBytesFrom(content)).toBe(content)
  })

  it('fails clearly when there is no .fit file', async () => {
    await expect(extractFitFromZip(zip('notes.txt', content))).rejects.toThrow(ZipError)
  })
})
