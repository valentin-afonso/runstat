/**
 * Spike FIT (M0) — local decoding benchmark (Node, indicative only: the reference measurement is
 * the CPU time of a deployed Worker, see spikes/README.md).
 *
 * Usage: pnpm spike:fit:bench [file.fit|file.zip ...] [--iterations=200]
 * Without files, benchmarks synthetic 1 h and 3 h runs.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { performance } from 'node:perf_hooks'
import { decodeFit } from '#/domain/fit/decoder'
import { syntheticRunFit } from '#/domain/fit/testing/synthetic-run'
import { fitBytesFrom } from '#/domain/fit/unzip'

const args = process.argv.slice(2)
const iterations = Number(args.find((a) => a.startsWith('--iterations='))?.split('=')[1] ?? 200)
const files = args.filter((a) => !a.startsWith('--'))

const inputs: { name: string; bytes: Uint8Array }[] = files.length
  ? await Promise.all(
      files.map(async (file) => ({
        name: path.basename(file),
        bytes: await fitBytesFrom(new Uint8Array(await readFile(file))),
      })),
    )
  : [
      { name: 'synthétique 1 h', bytes: syntheticRunFit({ seconds: 3600 }) },
      { name: 'synthétique 3 h', bytes: syntheticRunFit({ seconds: 10_800 }) },
    ]

// Synthetic sample for testing the Worker endpoint (/api/spike/fit-decode) without real data.
const outDir = path.join(import.meta.dirname, 'out')
await mkdir(outDir, { recursive: true })
await writeFile(path.join(outDir, 'synthetic-1h.fit'), syntheticRunFit({ seconds: 3600 }))

function percentile(sorted: number[], p: number): number {
  return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))] ?? Number.NaN
}

console.log(`Décodage FIT, ${iterations} itérations par fichier (Node ${process.version})\n`)
for (const { name, bytes } of inputs) {
  // First decode of the process: closest to a fresh Worker isolate (no JIT warm-up yet).
  const coldStart = performance.now()
  decodeFit(bytes)
  const cold = performance.now() - coldStart
  for (let i = 0; i < 20; i++) decodeFit(bytes) // warm-up (JIT)
  const times: number[] = []
  let records = 0
  for (let i = 0; i < iterations; i++) {
    const start = performance.now()
    records = decodeFit(bytes).records.length
    times.push(performance.now() - start)
  }
  times.sort((a, b) => a - b)
  const withCrc: number[] = []
  for (let i = 0; i < Math.min(50, iterations); i++) {
    const start = performance.now()
    decodeFit(bytes, { verifyCrc: true })
    withCrc.push(performance.now() - start)
  }
  withCrc.sort((a, b) => a - b)
  console.log(
    `${name}: ${(bytes.length / 1024).toFixed(0)} Ko, ${records} records — à froid ${cold.toFixed(2)} ms, ` +
      `médiane ${percentile(times, 0.5).toFixed(2)} ms, p95 ${percentile(times, 0.95).toFixed(2)} ms, ` +
      `min ${(times[0] ?? 0).toFixed(2)} ms ; avec CRC : médiane ${percentile(withCrc, 0.5).toFixed(2)} ms`,
  )
}
console.log('\nObjectif H-05 : < 3 ms pour 1 h de course (mesure de référence : Worker déployé).')
