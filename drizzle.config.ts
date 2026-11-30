import { config } from 'dotenv'
import { defineConfig } from 'drizzle-kit'

// Locally, DATABASE_URL comes from .dev.vars (Neon dev branch, D-044); in CI/CD, from the environment.
config({ path: '.dev.vars', quiet: true })

export default defineConfig({
  out: './drizzle',
  schema: './src/server/db/schema',
  dialect: 'postgresql',
  // `generate` works without a database; `migrate` and `studio` need DATABASE_URL.
  dbCredentials: { url: process.env.DATABASE_URL ?? '' },
  strict: true,
})
