import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from '#/server/db/schema'

/**
 * Neon over HTTP (D-025): one stateless HTTPS request per query, no TCP pool to keep alive,
 * which suits Workers. Create one instance per request or per queue message.
 */
export function createDb(databaseUrl: string) {
  return drizzle({ client: neon(databaseUrl), schema })
}

export type Db = ReturnType<typeof createDb>
