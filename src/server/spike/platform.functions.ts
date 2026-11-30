import { env } from 'cloudflare:workers'
import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { z } from 'zod'
import { checkSpikeToken } from '#/server/spike/guard'

function colo(request: Request): string | null {
  const cf = (request as Request & { cf?: { colo?: unknown } }).cf
  return typeof cf?.colo === 'string' ? cf.colo : null
}

/** Public: proves that `/_serverFn/*` reaches the Worker (H-12). No binding is touched. */
export const pingWorker = createServerFn({ method: 'GET' }).handler(async () => {
  const request = getRequest()
  return { ok: true as const, serverTime: new Date().toISOString(), colo: colo(request) }
})

/**
 * Token-gated: exercises each binding with the cheapest operation (KV read, R2 head, one queue
 * message) so the owner can confirm on Cloudflare that the bindings are wired (H-12).
 * The queue message is a real `reconcile{recent}`; in M0 its consumer only logs it.
 */
export const probeBindings = createServerFn({ method: 'POST' })
  .validator(z.object({ token: z.string().max(256) }))
  .handler(async ({ data }) => {
    const auth = checkSpikeToken(env.SPIKE_TOKEN, data.token)
    if (!auth.ok) return { ok: false as const, status: auth.status }

    const results: Record<string, string> = {}
    try {
      const value = await env.RUNSTAT_KV.get('garmin:recent-hash')
      results.kv = value === null ? 'ok (clé absente)' : 'ok (clé présente)'
    } catch (error) {
      results.kv = `erreur : ${String(error)}`
    }
    try {
      const head = await env.FIT_BUCKET.head('fit/0.fit')
      results.r2 = head === null ? 'ok (objet absent)' : 'ok (objet présent)'
    } catch (error) {
      results.r2 = `erreur : ${String(error)}`
    }
    try {
      await env.INGEST_QUEUE.send({ kind: 'reconcile', scope: 'recent' })
      results.queue = 'ok (message envoyé, voir les logs « ingest.reconcile.todo »)'
    } catch (error) {
      results.queue = `erreur : ${String(error)}`
    }
    return { ok: true as const, results }
  })
