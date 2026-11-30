import { defineConfig } from 'vitest/config'

// Unit tests for pure logic (src/domain, src/server helpers). Kept apart from vite.config.ts so the
// Cloudflare and TanStack Start plugins do not run under Vitest.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
