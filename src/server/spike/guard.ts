/**
 * Guard for the temporary M0 spike endpoints. They are disabled unless the `SPIKE_TOKEN` secret is
 * set, and every call must present that token. Remove this module with the spikes once M0 is closed.
 */
export function spikeEnabled(expected: string | undefined): expected is string {
  return typeof expected === 'string' && expected.length >= 16
}

/** Constant-time comparison (the length itself is not treated as secret). */
export function tokensMatch(expected: string, provided: string): boolean {
  const encoder = new TextEncoder()
  const a = encoder.encode(expected)
  const b = encoder.encode(provided)
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0)
  return diff === 0
}

export function bearerToken(request: Request): string {
  const header = request.headers.get('authorization') ?? ''
  return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : ''
}

export type SpikeAuthResult = { ok: true } | { ok: false; status: 401 | 404 }

export function checkSpikeToken(expected: string | undefined, provided: string): SpikeAuthResult {
  if (!spikeEnabled(expected)) return { ok: false, status: 404 }
  if (!tokensMatch(expected, provided)) return { ok: false, status: 401 }
  return { ok: true }
}
