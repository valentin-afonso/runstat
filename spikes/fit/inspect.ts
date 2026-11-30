/**
 * Spike FIT (M0) — inspects REAL activity files to verify H-04 (VO2max in message 140),
 * H-17 (cadence per leg) and H-22 (structured workout steps), and checks the decoder against the
 * official SDK on them.
 *
 * Usage: pnpm spike:fit:inspect <file.fit|file.zip> [...]
 *
 * WARNING: the report prints personal and health data (heart rate, VO2max, dates). Read it
 * locally; never paste it into docs/, an issue or a commit (the repository is public, D-033).
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { performance } from 'node:perf_hooks'
import { Decoder, Profile, Stream } from '@garmin/fitsdk'
import { decodeFit } from '#/domain/fit/decoder'
import { MESG } from '#/domain/fit/profile'
import { fitBytesFrom, isZip } from '#/domain/fit/unzip'

const files = process.argv.slice(2)
if (files.length === 0) {
  console.error('Usage : pnpm spike:fit:inspect <fichier.fit|fichier.zip> [...]')
  process.exit(1)
}

const messageName = (num: number) =>
  (Profile.messages as Record<number, { name?: string }>)[num]?.name ?? 'non documenté'

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)] ?? Number.NaN
}

console.log(
  '⚠️  Ce rapport contient des données personnelles et de santé : ne pas le copier dans docs/ ni dans un dépôt public.\n',
)

for (const file of files) {
  const raw = new Uint8Array(await readFile(file))
  const bytes = await fitBytesFrom(raw)
  const ours = decodeFit(bytes, { verifyCrc: true, inventory: true })
  const sdk = new Decoder(Stream.fromByteArray(bytes)).read({ includeUnknownData: true })
  const sdkMessages = sdk.messages as unknown as Record<string, Record<string, unknown>[]>

  const runs: number[] = []
  for (let i = 0; i < 30; i++) {
    const start = performance.now()
    decodeFit(bytes)
    runs.push(performance.now() - start)
  }

  const r = ours.records
  const count = (predicate: (i: number) => boolean) => {
    let n = 0
    for (let i = 0; i < r.length; i++) if (predicate(i)) n++
    return n
  }
  const pct = (n: number) => (r.length ? `${Math.round((100 * n) / r.length)} %` : '—')
  const cadences: number[] = []
  for (let i = 0; i < r.length; i++) {
    const c = r.cadence[i] as number
    if (c > 0) cadences.push(c)
  }
  const session = ours.sessions[0]

  console.log(`═══ ${path.basename(file)}${isZip(raw) ? ' (ZIP)' : ''}`)
  console.log(
    `Fichier : ${(bytes.length / 1024).toFixed(0)} Ko, protocole ${ours.info.protocolVersion}, profil ${ours.info.profileVersion}, CRC ${ours.info.crcValid ? 'OK' : 'KO'}, tronqué : ${ours.info.truncated ? 'oui' : 'non'}`,
  )
  console.log(`Décodage (Node) : médiane ${median(runs).toFixed(2)} ms`)
  console.log(
    `Accord avec le SDK : records ${r.length} / ${sdkMessages.recordMesgs?.length ?? 0}, laps ${ours.laps.length} / ${sdkMessages.lapMesgs?.length ?? 0}, sessions ${ours.sessions.length} / ${sdkMessages.sessionMesgs?.length ?? 0}, erreurs SDK : ${sdk.errors.length}`,
  )

  console.log('\nMessages présents (numéro global : nombre) :')
  const inventory = Object.entries(ours.info.inventory ?? {}).sort((a, b) => b[1] - a[1])
  for (const [num, n] of inventory)
    console.log(`  ${num.padStart(5)} ${messageName(Number(num)).padEnd(28)} ${n}`)

  console.log('\nRecords :')
  console.log(
    `  FC ${pct(count((i) => (r.heartRate[i] as number) > 0))}, GPS ${pct(count((i) => r.latitude[i] !== 0x7fffffff))}, cadence ${pct(cadences.length)}, altitude ${pct(count((i) => !Number.isNaN(r.altitude[i])))}`,
  )

  console.log('\nH-17 — cadence (valeurs telles qu’écrites par la montre) :')
  console.log(`  médiane des records : ${median(cadences).toFixed(1)}`)
  console.log(`  moyenne de session : ${session?.avgCadence?.toFixed(1) ?? '—'}`)
  console.log(
    '  → si la montre affiche environ le double (pas/min), la cadence FIT est par jambe : pas/min = 2 × valeur.',
  )

  console.log(
    `\nSession : sport ${session?.sport ?? '—'}, sous-sport ${session?.subSport ?? '—'} (1 = tapis), effet aérobie ${session?.totalTrainingEffect ?? '—'}, anaérobie ${session?.totalAnaerobicTrainingEffect ?? '—'}`,
  )

  const intensities = new Map<number | undefined, number>()
  for (const lap of ours.laps)
    intensities.set(lap.intensity, (intensities.get(lap.intensity) ?? 0) + 1)
  console.log('\nH-22 — séance structurée :')
  console.log(
    `  workout : ${ours.workout ? `oui (« ${ours.workout.name ?? '?'} », ${ours.workoutSteps.length} étapes)` : 'non'}`,
  )
  console.log(
    `  laps avec wkt_step_index : ${ours.laps.filter((l) => l.workoutStepIndex !== undefined).length} / ${ours.laps.length}`,
  )
  console.log(
    `  intensités des laps (0 actif, 1 repos, 2 échauffement, 3 retour au calme, 4 récup, 5 intervalle) : ${[...intensities].map(([k, v]) => `${k ?? '?'}×${v}`).join(', ')}`,
  )

  console.log(
    `\nH-04 — message ${MESG.UNDOCUMENTED_140} (VO2max) : ${ours.message140.length ? 'présent' : 'ABSENT'}`,
  )
  for (const message of ours.message140) {
    console.log(`  champs bruts : ${JSON.stringify(message.fields)}`)
    console.log(
      `  VO2max candidate (champ 7 / 65536 × 3,5) : ${message.vo2maxCandidate?.toFixed(1) ?? '—'} → à comparer avec la valeur affichée par la montre`,
    )
  }
  console.log('')
}
