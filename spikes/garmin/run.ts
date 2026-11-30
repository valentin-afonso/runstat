/**
 * Spike Garmin (M0): discovers what the Garmin Connect Personal API really returns for the owner's
 * account, to verify H-01, H-02, H-03, H-06, H-07, H-08 (+ H-04 via the FIT, H-25 VO2max endpoint).
 *
 * Usage: pnpm spike:garmin [--pages=30]
 * Needs GARMIN_API_KEY in the environment, .dev.vars or .env.local (never committed).
 *
 * Outputs (all under spikes/garmin/out/, ignored by git):
 * - report.md: structure only (field names, types, HTTP statuses, counts) — review before sharing;
 * - raw/: untouched responses and FIT files (personal and health data: never commit);
 * - fixtures/: anonymized responses for the M2 tests — review, then move to fixtures/garmin/.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { config } from 'dotenv'
import { decodeFit } from '#/domain/fit/decoder'
import { extractFitFromZip, isZip } from '#/domain/fit/unzip'
import { Anonymizer } from './anonymize'
import { GarminSpikeClient } from './client'

config({ path: ['.dev.vars', '.env.local'], quiet: true })
const apiKey = process.env.GARMIN_API_KEY
if (!apiKey) {
  console.error('GARMIN_API_KEY est absente (variable d’environnement, .dev.vars ou .env.local).')
  process.exit(1)
}

const pagesArg = process.argv.find((a) => a.startsWith('--pages='))
const maxPages = Number(pagesArg?.split('=')[1] ?? 30)
const outDir = path.join(import.meta.dirname, 'out')
const rawDir = path.join(outDir, 'raw')
const fixturesDir = path.join(outDir, 'fixtures')
await mkdir(rawDir, { recursive: true })
await mkdir(fixturesDir, { recursive: true })

const client = new GarminSpikeClient(apiKey)
const anonymizer = new Anonymizer()
const report: string[] = [
  '# Rapport du spike Garmin (M0)',
  '',
  `Généré le ${new Date().toISOString()}. Contient uniquement des noms de champs, des types, des statuts`,
  'HTTP et des comptes. **Relire avant de partager.**',
]

const say = (text = '') => {
  report.push(text)
  console.log(text)
}
const section = (title: string) => say(`\n## ${title}\n`)

type Json = unknown
const isObject = (v: Json): v is Record<string, Json> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/** Enum-like fields whose VALUES are safe and useful to show in the report. */
const SHOW_VALUE = /(typeKey|eventType|trainingEffectLabel|sportType|unitKey)$/i

/** Flattens a JSON value into "path: type" lines (first array element only, depth-limited). */
function shape(value: Json, prefix = '', depth = 0, out: string[] = []): string[] {
  if (depth > 5) return out
  if (Array.isArray(value)) {
    out.push(`${prefix}[]: array(${value.length})`)
    if (value.length) shape(value[0], `${prefix}[]`, depth + 1, out)
  } else if (isObject(value)) {
    for (const [key, child] of Object.entries(value)) {
      shape(child, prefix ? `${prefix}.${key}` : key, depth + 1, out)
    }
  } else {
    const type = value === null ? 'null' : typeof value
    const shown = typeof value === 'string' && SHOW_VALUE.test(prefix) ? ` = "${value}"` : ''
    out.push(`${prefix}: ${type}${shown}`)
  }
  return out
}

function matching(lines: string[], pattern: RegExp): string[] {
  return lines.filter((l) => pattern.test(l.split(':')[0] ?? ''))
}

function report_shape(lines: string[], max = 400) {
  say('<details><summary>Structure</summary>\n')
  say('```')
  for (const l of lines.slice(0, max)) say(l)
  if (lines.length > max) say(`… ${lines.length - max} lignes de plus`)
  say('```\n</details>')
}

async function saveRaw(name: string, data: Json | Uint8Array) {
  const file = path.join(rawDir, name)
  await writeFile(file, data instanceof Uint8Array ? data : JSON.stringify(data, null, 2))
}

async function saveFixture(name: string, data: Json) {
  await writeFile(path.join(fixturesDir, name), JSON.stringify(anonymizer.value(data), null, 2))
}

async function getJson(
  pathAndQuery: string,
  label: string,
): Promise<{ status: number; body: Json }> {
  const response = await client.get(pathAndQuery, label)
  const text = await response.text()
  let body: Json = null
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = { nonJson: text.slice(0, 80) }
    }
  }
  return { status: response.status, body }
}

/** Runs one spike step; a failure is reported and the next steps still run. */
async function step(title: string, run: () => Promise<void>) {
  section(title)
  try {
    await run()
  } catch (error) {
    say(`**Échec** : ${error instanceof Error ? error.message : String(error)}`)
  }
}

const isoDay = (date: Date) => date.toISOString().slice(0, 10)
const today = new Date()
const daysAgo = (n: number) => new Date(today.getTime() - n * 86_400_000)

let activities: Record<string, Json>[] = []
const typeKeyOf = (a: Record<string, Json>) =>
  isObject(a.activityType) && typeof a.activityType.typeKey === 'string'
    ? a.activityType.typeKey
    : ''
const eventTypeOf = (a: Record<string, Json>) =>
  isObject(a.eventType) && typeof a.eventType.typeKey === 'string' ? a.eventType.typeKey : ''

await step('Jeton (échange clé → jeton 24 h)', async () => {
  const { expiresAt, ms } = await client.exchangeToken()
  const hours = expiresAt ? ((expiresAt * 1000 - Date.now()) / 3_600_000).toFixed(1) : 'inconnue'
  say(`Jeton obtenu en ${ms.toFixed(0)} ms ; validité restante d’après le JWT : ${hours} h.`)
})

await step('H-01 — liste des activités (20 dernières)', async () => {
  const { status, body } = await getJson(
    '/activitylist-service/activities/search/activities?start=0&limit=20',
    'activity-list',
  )
  say(`HTTP ${status} ; ${Array.isArray(body) ? body.length : 0} activités.`)
  if (!Array.isArray(body)) return
  activities = body.filter(isObject)
  await saveRaw('activity-list.json', body)
  await saveFixture('activity-list.json', body.slice(0, 5))
  const lines = shape(body[0])
  const checks: [string, RegExp][] = [
    ['type d’activité', /activityType/i],
    ['type d’événement (course)', /eventType/i],
    ['effet d’entraînement', /trainingeffect/i],
    ['VO2max', /vo2/i],
    ['cadence', /cadence/i],
    ['FC', /hr$|heartrate/i],
    ['D+', /elevationgain|ascent/i],
    ['durées', /duration/i],
    ['début (local / GMT)', /starttime/i],
    ['activité manuelle', /manual/i],
    ['tours / splits', /lap|split/i],
  ]
  for (const [name, pattern] of checks) {
    const found = matching(lines, pattern)
    say(`- ${name} : ${found.length ? found.map((l) => `\`${l}\``).join(', ') : '**absent**'}`)
  }
  const types = new Map<string, number>()
  for (const a of activities) types.set(typeKeyOf(a), (types.get(typeKeyOf(a)) ?? 0) + 1)
  say(`- typeKey rencontrés : ${[...types].map(([k, n]) => `${k || '?'}×${n}`).join(', ')}`)
  report_shape(lines)
})

const latestRun = () =>
  activities.find((a) => /running/.test(typeKeyOf(a)) && !/treadmill|indoor/.test(typeKeyOf(a)))
const selected = () => {
  const picks: [string, Record<string, Json>][] = []
  const run = latestRun()
  if (run) picks.push(['course', run])
  const treadmill = activities.find((a) => /treadmill|indoor/.test(typeKeyOf(a)))
  if (treadmill) picks.push(['tapis', treadmill])
  const race = activities.find((a) => /race/.test(eventTypeOf(a)))
  if (race && race !== run) picks.push(['compétition', race])
  return picks
}

await step('H-01 / H-08 — détail d’une activité', async () => {
  const picks = selected()
  if (!picks.length) {
    say('Aucune course à pied dans les 20 dernières activités.')
    return
  }
  for (const [kind, activity] of picks) {
    const { status, body } = await getJson(
      `/activity-service/activity/${activity.activityId}`,
      'activity-detail',
    )
    say(`### ${kind} — HTTP ${status}`)
    if (status !== 200) continue
    await saveRaw(`activity-detail-${kind}.json`, body)
    await saveFixture(`activity-detail-${kind}.json`, body)
    const lines = shape(body)
    say(
      `- type d’événement : ${
        matching(lines, /eventType/i)
          .map((l) => `\`${l}\``)
          .join(', ') || '**absent**'
      }`,
    )
    say(
      `- effet d’entraînement : ${matching(lines, /trainingeffect/i).length ? 'présent' : '**absent**'}`,
    )
    say(
      `- splits / laps dans le détail : ${matching(lines, /split|lap/i).length ? 'présents' : 'absents'}`,
    )
    report_shape(lines, 250)
  }
})

await step('H-22 — séances structurées (endpoint workouts)', async () => {
  const run = latestRun()
  if (!run) return say('Pas de course récente.')
  const { status, body } = await getJson(
    `/activity-service/activity/${run.activityId}/workouts`,
    'workouts',
  )
  say(`HTTP ${status}`)
  if (status === 200 && body !== null) {
    await saveFixture('activity-workouts.json', body)
    report_shape(shape(body), 120)
  }
})

await step('H-08 — sondes d’endpoints de splits (non documentés)', async () => {
  const run = latestRun()
  if (!run) return say('Pas de course récente.')
  for (const suffix of ['splits', 'typedsplits', 'split_summaries']) {
    const { status, body } = await getJson(
      `/activity-service/activity/${run.activityId}/${suffix}`,
      suffix,
    )
    say(`- \`/activity-service/activity/{id}/${suffix}\` : HTTP ${status}`)
    if (status === 200 && body !== null) {
      await saveFixture(`activity-${suffix}.json`, body)
      report_shape(shape(body), 80)
    }
  }
})

await step('H-04 / H-05 — téléchargement du FIT original', async () => {
  const run = latestRun()
  if (!run) return say('Pas de course récente.')
  const response = await client.get(
    `/download-service/files/activity/${run.activityId}`,
    'fit-download',
    'application/zip, application/x-zip-compressed, application/octet-stream',
  )
  const raw = new Uint8Array(await response.arrayBuffer())
  say(
    `HTTP ${response.status} ; ${(raw.length / 1024).toFixed(0)} Ko ; type ${response.headers.get('content-type')} ; ZIP : ${isZip(raw) ? 'oui' : 'non'}`,
  )
  if (response.status !== 200 || raw.length === 0) return
  await saveRaw('latest-run.zip', raw)
  const fit = isZip(raw) ? await extractFitFromZip(raw) : { name: 'latest-run.fit', bytes: raw }
  await saveRaw('latest-run.fit', fit.bytes)
  const activity = decodeFit(fit.bytes, { verifyCrc: true, inventory: true })
  say(
    `- entrée du ZIP : \`${fit.name.replace(/\d{6,}/g, '{id}')}\` (${(fit.bytes.length / 1024).toFixed(0)} Ko)`,
  )
  say(
    `- CRC : ${activity.info.crcValid ? 'OK' : 'KO'} ; records ${activity.records.length} ; laps ${activity.laps.length} ; sessions ${activity.sessions.length}`,
  )
  say(
    `- étapes de séance (H-22) : ${activity.workoutSteps.length} ; laps avec wkt_step_index : ${activity.laps.filter((l) => l.workoutStepIndex !== undefined).length}`,
  )
  say(
    `- **message 140 (VO2max, H-04) : ${activity.message140.length ? 'présent' : 'ABSENT'}** — valeur à comparer localement avec \`pnpm spike:fit:inspect spikes/garmin/out/raw/latest-run.fit\``,
  )
  say(`- types de messages : ${Object.keys(activity.info.inventory ?? {}).length}`)
})

await step('H-06 — zones FC', async () => {
  const { status, body } = await getJson('/biometric-service/heartRateZones/v2', 'hr-zones')
  say(`HTTP ${status}`)
  if (status === 200 && body !== null) {
    await saveFixture('heart-rate-zones.json', body)
    report_shape(shape(body), 120)
  }
})

await step('H-07 — FC de repos quotidienne', async () => {
  for (const date of [isoDay(daysAgo(1)), isoDay(daysAgo(30))]) {
    const { status, body } = await getJson(
      `/wellness-service/wellness/dailyHeartRate?date=${date}`,
      'daily-hr',
    )
    const lines = shape(body)
    say(
      `- J-${date === isoDay(daysAgo(1)) ? 1 : 30} : HTTP ${status} ; champs « resting » : ${
        matching(lines, /resting/i)
          .map((l) => `\`${l}\``)
          .join(', ') || '**absents**'
      }`,
    )
    if (status === 200 && date === isoDay(daysAgo(1))) {
      await saveFixture('daily-heart-rate.json', body)
      report_shape(lines, 60)
    }
  }
})

await step('H-25 — VO2max via l’API (maxmet, découvert dans le client officiel)', async () => {
  const { status, body } = await getJson(
    `/metrics-service/metrics/maxmet/daily/${isoDay(daysAgo(30))}/${isoDay(today)}`,
    'maxmet',
  )
  const lines = shape(body)
  say(
    `HTTP ${status} ; entrées : ${Array.isArray(body) ? body.length : '—'} ; champs VO2max : ${
      matching(lines, /vo2|maxmet/i)
        .map((l) => `\`${l}\``)
        .join(', ') || '**absents**'
    }`,
  )
  if (status === 200 && body !== null) {
    await saveFixture('maxmet-daily.json', body)
    report_shape(lines, 80)
  }
})

await step('Profil utilisateur (structure seulement)', async () => {
  const { status, body } = await getJson(
    '/userprofile-service/userprofile/settings',
    'user-settings',
  )
  say(`HTTP ${status} (aucune fixture : données personnelles)`)
  const lines = shape(body)
  say(
    `- champs FC max / zones : ${
      matching(lines, /maxhr|heartrate|zone/i)
        .map((l) => `\`${l}\``)
        .join(', ') || 'aucun'
    }`,
  )
})

await step('H-02 — profondeur de l’historique', async () => {
  let total = 0
  let oldestYear: number | null = null
  let pages = 0
  for (let start = 0; pages < maxPages; start += 100, pages++) {
    const { status, body } = await getJson(
      `/activitylist-service/activities/search/activities?start=${start}&limit=100`,
      'activity-list-page',
    )
    if (status !== 200 || !Array.isArray(body) || body.length === 0) break
    total += body.length
    const last = body[body.length - 1]
    const startTime = isObject(last) ? String(last.startTimeGMT ?? last.startTimeLocal ?? '') : ''
    const year = Number(startTime.slice(0, 4))
    if (year) oldestYear = year
  }
  say(
    `${total} activités lues sur ${pages} page(s) de 100${pages >= maxPages ? ` (plafond --pages=${maxPages} atteint : relancer avec plus de pages pour aller au bout)` : ''}.`,
  )
  say(`Année de la plus ancienne activité atteinte : ${oldestYear ?? 'inconnue'}.`)
})

section('H-03 — quotas observés')
const statuses = new Map<number, number>()
for (const call of client.calls) statuses.set(call.status, (statuses.get(call.status) ?? 0) + 1)
const latencies = client.calls.map((c) => c.ms).sort((a, b) => a - b)
say(
  `${client.calls.length} appels (1 req/s max) ; statuts : ${[...statuses].map(([s, n]) => `${s}×${n}`).join(', ')}`,
)
say(
  `Latence médiane : ${(latencies[Math.floor(latencies.length / 2)] ?? 0).toFixed(0)} ms ; retries : ${client.calls.filter((c) => c.attempt > 1).length}`,
)
const headerNames = new Set(client.calls.flatMap((c) => Object.keys(c.rateHeaders)))
say(`En-têtes liés aux quotas : ${headerNames.size ? [...headerNames].join(', ') : 'aucun'}`)

section('À vérifier à la main')
say(
  '- H-21 : Garmin Connect impose-t-il une seule clé Personal à la fois ? (visible dans les réglages de la clé)',
)
say('- O-02 : durée de validité choisie pour la clé (30, 90, 180 ou 365 jours).')

await writeFile(path.join(outDir, 'report.md'), `${report.join('\n')}\n`)
console.log(`\nRapport : ${path.relative(process.cwd(), path.join(outDir, 'report.md'))}`)
console.log('Données brutes : spikes/garmin/out/raw (ne jamais committer)')
console.log('Fixtures anonymisées à relire : spikes/garmin/out/fixtures')
