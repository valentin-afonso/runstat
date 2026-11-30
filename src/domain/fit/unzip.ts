/**
 * Garmin's activity download endpoint returns the original file inside a ZIP archive (official
 * client, 2026-11-30). This extracts it with the platform's DecompressionStream ('deflate-raw'),
 * available in Workers, browsers (Safari 16.4+) and Node, so no dependency is needed.
 * ZIP64 and encrypted archives are not supported (activity archives are small and plain).
 */

export class ZipError extends Error {
  override name = 'ZipError'
}

export interface ZipEntry {
  name: string
  method: number
  compressedSize: number
  uncompressedSize: number
  localHeaderOffset: number
}

const LOCAL_HEADER = 0x04034b50
const CENTRAL_HEADER = 0x02014b50
const END_OF_CENTRAL_DIRECTORY = 0x06054b50
const METHOD_STORED = 0
const METHOD_DEFLATE = 8

export function isZip(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04
  )
}

export function listZipEntries(bytes: Uint8Array): ZipEntry[] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  // The end-of-central-directory record is the last 22 bytes, plus an optional comment (< 64 KiB).
  let eocd = -1
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 0xffff); i--) {
    if (view.getUint32(i, true) === END_OF_CENTRAL_DIRECTORY) {
      eocd = i
      break
    }
  }
  if (eocd < 0) throw new ZipError('end of central directory not found')
  const count = view.getUint16(eocd + 10, true)
  let pos = view.getUint32(eocd + 16, true)
  const textDecoder = new TextDecoder()
  const entries: ZipEntry[] = []
  for (let i = 0; i < count; i++) {
    if (pos + 46 > bytes.length || view.getUint32(pos, true) !== CENTRAL_HEADER) {
      throw new ZipError('corrupt central directory')
    }
    const nameLength = view.getUint16(pos + 28, true)
    const extraLength = view.getUint16(pos + 30, true)
    const commentLength = view.getUint16(pos + 32, true)
    const compressedSize = view.getUint32(pos + 20, true)
    const uncompressedSize = view.getUint32(pos + 24, true)
    if (compressedSize === 0xffffffff || uncompressedSize === 0xffffffff) {
      throw new ZipError('ZIP64 archives are not supported')
    }
    entries.push({
      name: textDecoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLength)),
      method: view.getUint16(pos + 10, true),
      compressedSize,
      uncompressedSize,
      localHeaderOffset: view.getUint32(pos + 42, true),
    })
    pos += 46 + nameLength + extraLength + commentLength
  }
  return entries
}

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data as Uint8Array<ArrayBuffer>])
    .stream()
    .pipeThrough(new DecompressionStream('deflate-raw'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

export async function extractZipEntry(bytes: Uint8Array, entry: ZipEntry): Promise<Uint8Array> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const header = entry.localHeaderOffset
  if (header + 30 > bytes.length || view.getUint32(header, true) !== LOCAL_HEADER) {
    throw new ZipError(`corrupt local header for ${entry.name}`)
  }
  const dataStart =
    header + 30 + view.getUint16(header + 26, true) + view.getUint16(header + 28, true)
  const data = bytes.subarray(dataStart, dataStart + entry.compressedSize)
  if (data.length !== entry.compressedSize) throw new ZipError(`truncated entry ${entry.name}`)
  let output: Uint8Array
  if (entry.method === METHOD_STORED) output = data
  else if (entry.method === METHOD_DEFLATE) output = await inflateRaw(data)
  else throw new ZipError(`unsupported compression method ${entry.method}`)
  if (output.length !== entry.uncompressedSize)
    throw new ZipError(`size mismatch for ${entry.name}`)
  return output
}

/** Returns the first `.fit` file of a Garmin activity archive. */
export async function extractFitFromZip(
  bytes: Uint8Array,
): Promise<{ name: string; bytes: Uint8Array }> {
  const entry = listZipEntries(bytes).find((e) => e.name.toLowerCase().endsWith('.fit'))
  if (!entry) throw new ZipError('no .fit file in the archive')
  return { name: entry.name, bytes: await extractZipEntry(bytes, entry) }
}

/** Accepts either a raw FIT file or a Garmin ZIP archive and returns the FIT bytes. */
export async function fitBytesFrom(input: Uint8Array): Promise<Uint8Array> {
  return isZip(input) ? (await extractFitFromZip(input)).bytes : input
}
