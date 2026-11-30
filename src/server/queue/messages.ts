import { z } from 'zod'

const isoDate = z.iso.date()

/**
 * Messages of the `runstat-ingest` queue (data-model.md §5, D-044).
 * Activity ids are Garmin activityIds (positive integers well below 2^53).
 */
export const ingestMessageSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('activity'), id: z.number().int().positive() }),
  z.object({ kind: z.literal('backfill-page'), start: z.number().int().nonnegative() }),
  z.object({ kind: z.literal('reconcile'), scope: z.enum(['recent', 'full']) }),
  z.object({ kind: z.literal('health'), from: isoDate, to: isoDate }),
])

export type IngestMessage = z.infer<typeof ingestMessageSchema>
export type IngestMessageKind = IngestMessage['kind']
