import { errorFields, log } from '#/server/log'
import { type IngestMessage, ingestMessageSchema } from '#/server/queue/messages'

type Handler<K extends IngestMessage['kind']> = (
  message: Extract<IngestMessage, { kind: K }>,
  env: Env,
) => Promise<void>

/**
 * Ingestion pipeline handlers (architecture/overview.md §5.3). They are implemented in milestone M2;
 * in M0 they only prove that the queue consumer is wired end to end on Cloudflare (H-12).
 */
const handlers: { [K in IngestMessage['kind']]: Handler<K> } = {
  activity: async (message) => log.info('ingest.activity.todo', { id: message.id }),
  'backfill-page': async (message) => log.info('ingest.backfill.todo', { start: message.start }),
  reconcile: async (message) => log.info('ingest.reconcile.todo', { scope: message.scope }),
  health: async (message) => log.info('ingest.health.todo', { from: message.from, to: message.to }),
}

/** Exponential backoff for retries: 30 s, 60 s, 120 s… capped at 1 h (queue max is 24 h). */
export function retryDelaySeconds(attempts: number): number {
  return Math.min(3600, 30 * 2 ** Math.max(0, attempts - 1))
}

async function dispatch(message: IngestMessage, env: Env): Promise<void> {
  // The mapped type guarantees the handler matches the message kind.
  const handler = handlers[message.kind] as Handler<IngestMessage['kind']>
  await handler(message, env)
}

export async function handleIngestBatch(batch: MessageBatch<unknown>, env: Env): Promise<void> {
  for (const message of batch.messages) {
    const parsed = ingestMessageSchema.safeParse(message.body)
    if (!parsed.success) {
      // A malformed message will never succeed: drop it instead of burning retries.
      log.error('ingest.invalid-message', {
        messageId: message.id,
        issues: parsed.error.issues.length,
      })
      message.ack()
      continue
    }
    try {
      await dispatch(parsed.data, env)
      message.ack()
    } catch (error) {
      const delaySeconds = retryDelaySeconds(message.attempts)
      log.warn('ingest.retry', {
        kind: parsed.data.kind,
        attempts: message.attempts,
        delaySeconds,
        ...errorFields(error),
      })
      message.retry({ delaySeconds })
    }
  }
}
