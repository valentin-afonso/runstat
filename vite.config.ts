import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tailwindcss(),
    tanstackStart({
      // SPA mode (D-024): the shell is prerendered at build time and served as a static asset.
      // Cloudflare's `single-page-application` fallback serves `/index.html`, hence this output path.
      spa: { enabled: true, prerender: { outputPath: '/index' } },
    }),
    viteReact(),
  ],
})
