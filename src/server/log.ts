/**
 * Structured logger for Workers Logs (D-044): one JSON object per line, indexed by Cloudflare.
 * Never log secrets, Garmin keys/tokens, or health data (heart rate, GPS) — only ids and counters.
 */
type Level = 'debug' | 'info' | 'warn' | 'error'
type Fields = Record<string, unknown>

function write(level: Level, event: string, fields?: Fields): void {
  const entry = { level, event, ...fields }
  if (level === 'error') console.error(entry)
  else if (level === 'warn') console.warn(entry)
  else console.log(entry)
}

export const log = {
  debug: (event: string, fields?: Fields) => write('debug', event, fields),
  info: (event: string, fields?: Fields) => write('info', event, fields),
  warn: (event: string, fields?: Fields) => write('warn', event, fields),
  error: (event: string, fields?: Fields) => write('error', event, fields),
}

export function errorFields(error: unknown): Fields {
  if (error instanceof Error) return { error: error.name, message: error.message }
  return { error: String(error) }
}
