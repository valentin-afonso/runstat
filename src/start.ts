import { createCsrfMiddleware, createStart } from '@tanstack/react-start'

/**
 * Server functions are same-origin RPC endpoints. TanStack Start only installs its CSRF middleware
 * automatically when no start instance exists; since this file defines one, it must be explicit.
 */
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === 'serverFn',
})

export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware],
  // SPA (D-024): pages never render on the server; only the root route opts back in (ssr: true)
  // to produce the prerendered shell. Unlike TanStack's own shell flag (TSS_PRERENDERING), this
  // also works when the prerender runs inside workerd with the Cloudflare Vite plugin (H-12).
  defaultSsr: false,
}))
