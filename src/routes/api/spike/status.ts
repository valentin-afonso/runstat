import { createFileRoute } from '@tanstack/react-router'

/** Public: proves that `/api/*` is routed to the Worker before static assets (H-12). */
export const Route = createFileRoute('/api/spike/status')({
  server: {
    handlers: {
      GET: async () =>
        Response.json(
          { ok: true, runtime: 'worker', time: new Date().toISOString() },
          { headers: { 'cache-control': 'no-store' } },
        ),
    },
  },
})
