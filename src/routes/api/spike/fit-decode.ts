import { env } from 'cloudflare:workers'
import { createFileRoute } from '@tanstack/react-router'
import { decodeFit } from '#/domain/fit/decoder'
import { fitBytesFrom, isZip } from '#/domain/fit/unzip'
import { errorFields, log } from '#/server/log'
import { bearerToken, checkSpikeToken } from '#/server/spike/guard'

const MAX_BYTES = 5 * 1024 * 1024

/**
 * Spike FIT (H-05): decodes a FIT file (or Garmin ZIP) posted by the owner so the CPU time of the
 * invocation can be read in Workers Observability. Token-gated; responds with counts only (no
 * health values) and logs counts only. Remove with the other spike endpoints after M0.
 */
export const Route = createFileRoute('/api/spike/fit-decode')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const auth = checkSpikeToken(env.SPIKE_TOKEN, bearerToken(request))
        if (!auth.ok) return new Response(null, { status: auth.status })

        const raw = new Uint8Array(await request.arrayBuffer())
        if (raw.length === 0 || raw.length > MAX_BYTES) return new Response(null, { status: 413 })
        try {
          const zipped = isZip(raw)
          const bytes = await fitBytesFrom(raw)
          const activity = decodeFit(bytes)
          const summary = {
            zipped,
            bytes: bytes.length,
            records: activity.records.length,
            laps: activity.laps.length,
            sessions: activity.sessions.length,
            workoutSteps: activity.workoutSteps.length,
            message140: activity.message140.length,
            truncated: activity.info.truncated,
          }
          log.info('spike.fit-decode', summary)
          return Response.json(summary)
        } catch (error) {
          log.warn('spike.fit-decode.failed', errorFields(error))
          return Response.json({ error: 'decode failed' }, { status: 422 })
        }
      },
    },
  },
})
