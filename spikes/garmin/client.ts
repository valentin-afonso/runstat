/**
 * Minimal Garmin Connect Personal API client for the M0 spike. Endpoints and token exchange follow
 * the official reference client (github.com/garmin/connect-personal-api-python, read 2026-11-30).
 * Cautious pace (quotas are not published, H-03): one request per second at most, exponential
 * backoff on 429/5xx honouring Retry-After, one token refresh on 401.
 * The API key and the bearer token are never printed.
 */
import { performance } from 'node:perf_hooks'

export const GARMIN_BASE_URL = 'https://personal.connectapi.garmin.com'
const TOKEN_PATH = '/personalapitoken-service/personal-api/personal-api-key/token'

export interface CallRecord {
  method: 'GET' | 'POST'
  /** Path with ids replaced by placeholders, safe to print. */
  label: string
  status: number
  ms: number
  attempt: number
  /** Response headers that look rate-limit related (names and values). */
  rateHeaders: Record<string, string>
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function rateHeaders(response: Response): Record<string, string> {
  const out: Record<string, string> = {}
  response.headers.forEach((value, name) => {
    if (/rate|retry|quota|limit|throttl/i.test(name)) out[name] = value
  })
  return out
}

/** Reads the `exp` claim of a JWT without verifying it (the token itself is never logged). */
export function jwtExpiry(token: string): number | null {
  const payload = token.split('.')[1]
  if (!payload) return null
  try {
    const json = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp?: unknown }
    return typeof json.exp === 'number' ? json.exp : null
  } catch {
    return null
  }
}

export class GarminSpikeClient {
  private token: string | null = null
  private lastRequestAt = 0
  readonly calls: CallRecord[] = []

  constructor(
    private readonly apiKey: string,
    private readonly minIntervalMs = 1000,
  ) {}

  private async throttle(): Promise<void> {
    const wait = this.lastRequestAt + this.minIntervalMs - Date.now()
    if (wait > 0) await sleep(wait)
    this.lastRequestAt = Date.now()
  }

  /** Exchanges the API key for a bearer token (plain-text JWT, valid 24 h at most). */
  async exchangeToken(): Promise<{ expiresAt: number | null; ms: number }> {
    await this.throttle()
    const start = performance.now()
    const response = await fetch(GARMIN_BASE_URL + TOKEN_PATH, {
      method: 'POST',
      headers: { Authorization: `ApiKey ${this.apiKey}`, Accept: '*/*' },
    })
    const ms = performance.now() - start
    this.calls.push({
      method: 'POST',
      label: 'token',
      status: response.status,
      ms,
      attempt: 1,
      rateHeaders: rateHeaders(response),
    })
    if (!response.ok) throw new Error(`échange de jeton refusé : HTTP ${response.status}`)
    this.token = (await response.text()).trim()
    return { expiresAt: jwtExpiry(this.token), ms }
  }

  async get(path: string, label: string, accept = 'application/json'): Promise<Response> {
    for (let attempt = 1; attempt <= 4; attempt++) {
      if (!this.token) await this.exchangeToken()
      await this.throttle()
      const start = performance.now()
      const response = await fetch(GARMIN_BASE_URL + path, {
        headers: { Authorization: `Bearer ${this.token}`, Accept: accept },
      })
      this.calls.push({
        method: 'GET',
        label,
        status: response.status,
        ms: performance.now() - start,
        attempt,
        rateHeaders: rateHeaders(response),
      })
      if (response.status === 401 && attempt === 1) {
        this.token = null // the token may have expired: refresh once
        continue
      }
      if (response.status === 429 || response.status >= 500) {
        const retryAfter = Number(response.headers.get('retry-after'))
        const delay =
          Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 5000 * 2 ** attempt
        await sleep(Math.min(delay, 120_000))
        continue
      }
      return response
    }
    throw new Error(`${label} : abandon après 4 tentatives`)
  }
}
