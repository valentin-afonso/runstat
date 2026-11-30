import { log } from '#/server/log'

/** Must match `triggers.crons` in wrangler.jsonc. */
export const CRONS = {
  /** KV-guarded check of the 20 most recent Garmin activities (D-019, D-025, D-044). */
  guard: '*/15 * * * *',
  /** Full reconciliation, resting HR, HR zones import, purges (D-044). */
  daily: '30 3 * * *',
} as const

/**
 * Scheduled handler. The real work (Garmin calls, KV fingerprint, enqueueing) arrives in M2;
 * in M0 each trigger only emits a log line, which is how the spike verifies that crons fire (H-12).
 */
export async function handleScheduled(controller: ScheduledController, _env: Env): Promise<void> {
  const scheduledTime = new Date(controller.scheduledTime).toISOString()
  switch (controller.cron) {
    case CRONS.guard:
      log.info('cron.guard.todo', { scheduledTime })
      return
    case CRONS.daily:
      log.info('cron.daily.todo', { scheduledTime })
      return
    default:
      log.warn('cron.unknown', { cron: controller.cron, scheduledTime })
  }
}
