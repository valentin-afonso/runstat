import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { type ReactNode, useCallback, useEffect, useState } from 'react'
import { type DecodedFit, FitDecodeWorker } from '#/client/fit/decode'
import { collectDiagnostics, type Diagnostics, recordLaunch } from '#/client/spike/diagnostics'
import { garminLikeRunFit } from '#/client/spike/fit-sample'
import { strings } from '#/client/strings'
import { pingWorker, probeBindings } from '#/server/spike/platform.functions'

export const Route = createFileRoute('/spike/platform')({ component: PlatformSpike })

const t = strings.spikePlatform
const TOKEN_STORAGE_KEY = 'runstat-spike-token'

function yesNo(value: boolean | null | undefined): string {
  if (value === null || value === undefined) return strings.common.unknown
  return value ? strings.common.yes : strings.common.no
}

function megabytes(bytes: number | null): string {
  return bytes === null ? strings.common.unknown : `${(bytes / 1_048_576).toFixed(1)} Mo`
}

const FIT_DECODE_RUNS = 10

/**
 * Decodes the same file FIT_DECODE_RUNS times in a fresh worker (H-26) and summarizes the timings
 * and counts only (no health values).
 */
async function timeFitDecode(bytes: Uint8Array): Promise<string> {
  const decoder = new FitDecodeWorker()
  try {
    const runs: DecodedFit[] = []
    for (let i = 0; i < FIT_DECODE_RUNS; i++) runs.push(await decoder.decode(bytes))
    const [first, ...rest] = runs as [DecodedFit, ...DecodedFit[]]
    const next = rest.map((run) => run.unzipMs + run.decodeMs).sort((a, b) => a - b)
    const ms = (value: number) => `${value.toFixed(1)} ms`
    const unzip = first.zipped ? ` (${t.fitUnzip} ${ms(first.unzipMs)})` : ''
    return [
      `${(bytes.length / 1024).toFixed(0)} Ko${first.zipped ? ' (ZIP)' : ''}`,
      `${t.fitFirst} : ${ms(first.unzipMs + first.decodeMs)}${unzip}`,
      `${t.fitNext} : ${ms(next[Math.floor(next.length / 2)] ?? Number.NaN)}`,
      `${first.activity.records.length} ${t.fitRecords}, ${first.activity.laps.length} ${t.fitLaps}`,
    ].join('\n')
  } finally {
    decoder.terminate()
  }
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-neutral-800 py-2">
      <dt className="text-neutral-400">{label}</dt>
      <dd className="text-right break-all">{children}</dd>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-xs font-medium tracking-widest text-neutral-500 uppercase">{title}</h2>
      <dl className="mt-2 border-t border-neutral-800 text-sm">{children}</dl>
    </section>
  )
}

function PlatformSpike() {
  const [diagnostics, setDiagnostics] = useState<Diagnostics | null>(null)
  const [serverFn, setServerFn] = useState<string>(strings.common.loading)
  const [apiRoute, setApiRoute] = useState<string>(strings.common.loading)
  const [token, setToken] = useState('')
  const [probe, setProbe] = useState<string | null>(null)
  const [fitResult, setFitResult] = useState<string | null>(null)
  const ping = useServerFn(pingWorker)
  const probeFn = useServerFn(probeBindings)

  const refresh = useCallback(async (launches: Awaited<ReturnType<typeof recordLaunch>>) => {
    setDiagnostics(await collectDiagnostics(launches))
  }, [])

  useEffect(() => {
    setToken(localStorage.getItem(TOKEN_STORAGE_KEY) ?? '')
    void recordLaunch()
      .catch(() => null)
      .then(refresh)
    ping()
      .then((result) => setServerFn(`ok · ${result.colo ?? 'local'} · ${result.serverTime}`))
      .catch((error: unknown) => setServerFn(`${t.error} : ${String(error)}`))
    fetch('/api/spike/status', { cache: 'no-store' })
      .then(async (response) => setApiRoute(`${response.status} · ${await response.text()}`))
      .catch((error: unknown) => setApiRoute(`${t.error} : ${String(error)}`))
  }, [ping, refresh])

  async function requestPersist() {
    await navigator.storage?.persist?.()
    await refresh(diagnostics?.launches ?? null)
  }

  async function runProbe() {
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
    setProbe(strings.common.loading)
    try {
      const result = await probeFn({ data: { token } })
      if (!result.ok) {
        setProbe(result.status === 404 ? t.probeDisabled : t.probeUnauthorized)
        return
      }
      setProbe(
        Object.entries(result.results)
          .map(([name, value]) => `${name} : ${value}`)
          .join('\n'),
      )
    } catch (error) {
      setProbe(`${t.error} : ${String(error)}`)
    }
  }

  async function runFitDecode(source: () => Promise<Uint8Array>) {
    setFitResult(strings.common.loading)
    try {
      setFitResult(await timeFitDecode(await source()))
    } catch (error) {
      setFitResult(`${t.error} : ${String(error)}`)
    }
  }

  const d = diagnostics
  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">{t.title}</h1>
      <p className="mt-3 text-sm text-neutral-400">{t.intro}</p>

      <Section title={t.display}>
        <Row label={t.standalone}>{yesNo(d?.standalone)}</Row>
        <Row label={t.online}>{yesNo(d?.online)}</Row>
        <Row label={t.userAgent}>
          <span className="text-xs">{d?.userAgent ?? strings.common.loading}</span>
        </Row>
      </Section>

      <Section title={t.serviceWorker}>
        <Row label={t.swSupported}>{yesNo(d?.swSupported)}</Row>
        <Row label={t.swControlled}>{yesNo(d?.swControlled)}</Row>
        <Row label={t.swVersion}>{d?.swVersion ?? strings.common.unavailable}</Row>
        <Row label={t.swCaches}>
          {d?.caches.length ? d.caches.map((c) => `${c.name} (${c.entries})`).join(', ') : '0'}
        </Row>
      </Section>

      <Section title={t.storage}>
        <Row label={t.persisted}>
          {yesNo(d?.persisted)}{' '}
          {d?.persisted === false && (
            <button type="button" className="ml-2 underline" onClick={() => void requestPersist()}>
              {t.requestPersist}
            </button>
          )}
        </Row>
        <Row label={t.usage}>
          {megabytes(d?.usageBytes ?? null)} / {megabytes(d?.quotaBytes ?? null)}
        </Row>
      </Section>

      <Section title={t.indexedDb}>
        <Row label={t.launches}>{d?.launches?.count ?? strings.common.unavailable}</Row>
        <Row label={t.firstSeen}>{d?.launches?.firstSeen ?? strings.common.unavailable}</Row>
        <p className="py-2 text-xs text-neutral-500">{t.idbHint}</p>
      </Section>

      <Section title={t.passkeys}>
        <Row label={t.platformAuthenticator}>{yesNo(d?.platformAuthenticator)}</Row>
        <Row label={t.conditionalUi}>{yesNo(d?.conditionalUi)}</Row>
      </Section>

      <Section title={t.worker}>
        <Row label={t.serverFn}>{serverFn}</Row>
        <Row label={t.apiRoute}>
          <span className="text-xs">{apiRoute}</span>
        </Row>
      </Section>

      <Section title={t.bindings}>
        <div className="flex gap-3 py-3">
          <label className="sr-only" htmlFor="spike-token">
            {t.tokenLabel}
          </label>
          <input
            id="spike-token"
            type="password"
            autoComplete="off"
            placeholder={t.tokenLabel}
            value={token}
            onChange={(event) => setToken(event.target.value)}
            className="min-w-0 flex-1 rounded-none border border-neutral-700 bg-black px-3 py-2"
          />
          <button
            type="button"
            className="border border-neutral-700 px-3"
            onClick={() => void runProbe()}
          >
            {t.probe}
          </button>
        </div>
        {probe && <pre className="pb-3 text-xs whitespace-pre-wrap">{probe}</pre>}
      </Section>

      <Section title={t.fitDecode}>
        <p className="py-2 text-xs text-neutral-500">{t.fitHint}</p>
        <div className="flex flex-wrap items-center gap-3 py-3">
          <button
            type="button"
            className="border border-neutral-700 px-3 py-2"
            onClick={() => void runFitDecode(async () => garminLikeRunFit(3600))}
          >
            {t.fitSynthetic}
          </button>
          <label className="border border-neutral-700 px-3 py-2">
            {t.fitPick}
            {/* No `accept`: iOS greys out the .fit extension it does not know. */}
            <input
              type="file"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0]
                event.target.value = ''
                if (file) void runFitDecode(async () => new Uint8Array(await file.arrayBuffer()))
              }}
            />
          </label>
        </div>
        {fitResult && (
          <pre data-testid="fit-decode-result" className="pb-3 text-xs whitespace-pre-wrap">
            {fitResult}
          </pre>
        )}
      </Section>
    </main>
  )
}
