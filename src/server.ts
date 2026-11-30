import handler from '@tanstack/react-start/server-entry'
import { handleScheduled } from '#/server/cron'
import { handleIngestBatch } from '#/server/queue/consumer'

/**
 * Worker entry point (architecture/overview.md §5.1):
 * - fetch: TanStack Start (server functions, /api/* routes). Static assets and the SPA shell
 *   are served by Cloudflare before reaching the Worker (wrangler.jsonc `assets`).
 * - scheduled: cron triggers.
 * - queue: `runstat-ingest` consumer.
 */
export default {
  fetch(request) {
    return handler.fetch(request)
  },
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(handleScheduled(controller, env))
  },
  async queue(batch, env) {
    await handleIngestBatch(batch, env)
  },
} satisfies ExportedHandler<Env>
