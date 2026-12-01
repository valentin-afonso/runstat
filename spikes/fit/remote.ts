/**
 * Spike FIT (M0) — reference measurement of H-05 on the deployed Worker. Posts each file to
 * /api/spike/fit-decode, one request at a time, alternating with the public control route
 * /api/spike/status, so the CPU time of every invocation can be read with
 * `pnpm exec wrangler tail runstat --format json` (field `cpuTime`) or in Workers Observability.
 *
 * Usage: pnpm spike:fit:remote --url=https://runstat.<sous-domaine>.workers.dev
 *          [--rounds=10] [--pause=1500] <file.fit|file.zip> [...]
 *
 * Needs SPIKE_TOKEN in the environment, .dev.vars or .env.local; it is never printed. The endpoint
 * answers with counts only (no health values), which is all this script prints.
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { config } from 'dotenv'

config({ path: ['.dev.vars', '.env.local'], quiet: true })

const args = process.argv.slice(2)
const option = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1]
const baseUrl = option('url')?.replace(/\/+$/, '')
const rounds = Number(option('rounds') ?? 10)
const pause = Number(option('pause') ?? 1500)
const files = args.filter((a) => !a.startsWith('--'))
const token = process.env.SPIKE_TOKEN

if (!baseUrl || files.length === 0) {
  console.error(
    'Usage : pnpm spike:fit:remote --url=https://runstat.<sous-domaine>.workers.dev [--rounds=10] <fichier.fit|fichier.zip> [...]',
  )
  process.exit(1)
}
if (!token) {
  console.error('SPIKE_TOKEN est absent (variable d’environnement, .dev.vars ou .env.local).')
  process.exit(1)
}

const inputs = await Promise.all(
  files.map(async (file) => ({ name: path.basename(file), bytes: await readFile(file) })),
)

console.log(
  `${rounds} tours, pause ${pause} ms : témoin puis ${inputs.map((i) => i.name).join(', ')}`,
)
for (let round = 1; round <= rounds; round++) {
  const control = await fetch(`${baseUrl}/api/spike/status`, { cache: 'no-store' })
  console.log(`#${round} témoin → ${control.status}`)
  await sleep(pause)
  for (const { name, bytes } of inputs) {
    const response = await fetch(`${baseUrl}/api/spike/fit-decode`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/octet-stream' },
      body: bytes,
    })
    const summary = response.ok ? ((await response.json()) as { records?: number }) : null
    console.log(
      `#${round} ${name} → ${response.status}${summary ? `, ${summary.records} records` : ''}`,
    )
    await sleep(pause)
  }
}
console.log('\nTemps CPU : wrangler tail (champ cpuTime) ou Workers Observability.')
