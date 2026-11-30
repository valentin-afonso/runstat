/**
 * Generates PROVISIONAL PWA icons (black square, three horizontal bars) until the visual identity
 * is designed and validated in M1 (D-036). Writes PNGs without any image dependency.
 * Usage: pnpm tsx scripts/generate-icons.ts
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { crc32, deflateSync } from 'node:zlib'

const outDir = path.resolve(import.meta.dirname, '..', 'public', 'icons')

/** Bars on a 512-unit grid, inside the maskable safe zone (central circle of radius 0.4). */
const BARS = [
  { y: 176, height: 40, x: 128, width: 256 },
  { y: 236, height: 40, x: 128, width: 200 },
  { y: 296, height: 40, x: 128, width: 144 },
]

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(typeAndData))
  return Buffer.concat([length, typeAndData, crc])
}

function renderPng(size: number): Buffer {
  const scale = size / 512
  const rowLength = 1 + size * 3 // filter byte + RGB
  const pixels = Buffer.alloc(rowLength * size) // zero-filled: black, filter type 0
  for (const bar of BARS) {
    const y0 = Math.round(bar.y * scale)
    const y1 = Math.round((bar.y + bar.height) * scale)
    const x0 = Math.round(bar.x * scale)
    const x1 = Math.round((bar.x + bar.width) * scale)
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++)
        pixels.fill(0xff, y * rowLength + 1 + x * 3, y * rowLength + 4 + x * 3)
    }
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header.writeUInt8(8, 8) // bit depth
  header.writeUInt8(2, 9) // colour type: RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function renderSvg(): string {
  const rects = BARS.map(
    (b) => `<rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}"/>`,
  )
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><title>runstat</title><rect width="512" height="512" fill="#000"/><g fill="#fff">${rects.join('')}</g></svg>\n`
}

await mkdir(outDir, { recursive: true })
await writeFile(path.join(outDir, 'apple-touch-icon.png'), renderPng(180))
await writeFile(path.join(outDir, 'icon-192.png'), renderPng(192))
await writeFile(path.join(outDir, 'icon-512.png'), renderPng(512))
await writeFile(path.join(outDir, 'icon.svg'), renderSvg())
console.log(`icons written to ${path.relative(process.cwd(), outDir)}`)
