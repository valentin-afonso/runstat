/**
 * Turns real Garmin JSON responses into PUBLISHABLE fixtures for the M2 integration tests
 * (the repository is public, D-033): same structure and types, but no real value survives.
 * - identifiers → stable fake ids (consistent across files, so references still match);
 * - free text (names, descriptions, device names…) → "REDACTED"; enum-like values are kept;
 * - dates and epoch timestamps → shifted by one offset (relative timings preserved);
 * - GPS coordinates → a neutral point;
 * - every other number → perturbed (±15 %), same precision.
 * The date offset and the perturbation seed are drawn at random for each run and never written
 * anywhere: this code is public, so fixed values would let anyone reverse the anonymization.
 * Output must still be reviewed by the owner before any commit.
 */

const NEUTRAL_LAT = 45.0
const NEUTRAL_LNG = 5.0
const WEEK_MS = 7 * 24 * 3600 * 1000

const ENUM_LIKE = /^[A-Za-z][A-Za-z0-9]*([_-][A-Za-z0-9]+)*$/
const KEEP_STRING_KEYS = /(typekey|unitkey|key$|type$|status$|label$|sport|zone|timezone|method)/i
/** Small enum-like integers whose meaning must survive (activity type ids, zone numbers…). */
const KEEP_NUMBER_KEYS = /(typeId$|TypeId$|sortOrder|zoneNumber|^zone$|version$)/
/**
 * Case-insensitive: Garmin writes both `userProfilePK` and `userProfilePk`. Over-matching a key
 * that merely ends in "id" only replaces a number by a fake id, which is the safe side.
 */
const ID_KEY = /(id$|pk$|uuid|guid)/i
const COORD_KEY = /(lat|lon|latitude|longitude)/i
const DATE_KEY = /(date|time|gmt|local|timestamp|created|updated)/i

const randomUint32 = () => crypto.getRandomValues(new Uint32Array(1))[0] as number

export class Anonymizer {
  private readonly ids = new Map<string, number>()
  private nextId = 1_000_000_001
  private seed = randomUint32() || 1
  /**
   * One shift for every date of the run: 200 to 400 whole weeks back (weekdays preserved), plus up
   * to ±90 minutes so the time of day of the sessions is blurred too.
   */
  private readonly shiftMs =
    -(200 + (randomUint32() % 201)) * WEEK_MS + ((randomUint32() % 181) - 90) * 60_000

  private random(): number {
    // xorshift32 seeded at random: uniform noise for the perturbation
    let x = this.seed
    x ^= x << 13
    x ^= x >>> 17
    x ^= x << 5
    this.seed = x >>> 0
    return this.seed / 4294967296
  }

  fakeId(value: string | number): number {
    const key = String(value)
    let id = this.ids.get(key)
    if (id === undefined) {
      id = this.nextId++
      this.ids.set(key, id)
    }
    return id
  }

  private perturb(value: number): number {
    if (value === 0 || !Number.isFinite(value)) return value
    const decimals = Number.isInteger(value)
      ? 0
      : Math.min(3, (String(value).split('.')[1] ?? '').length)
    const factor = 0.85 + 0.3 * this.random()
    return Number((value * factor).toFixed(decimals))
  }

  private shiftDate(value: string): string | null {
    const parsed = Date.parse(
      value.includes('T') || value.includes(' ') ? value.replace(' ', 'T') : value,
    )
    if (Number.isNaN(parsed)) return null
    const shifted = new Date(parsed + this.shiftMs).toISOString()
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return shifted.slice(0, 10)
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value))
      return shifted.slice(0, 19).replace('T', ' ')
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(value))
      return shifted.slice(0, value.length)
    return shifted
  }

  value(value: unknown, key = ''): unknown {
    if (value === null || typeof value === 'boolean') return value
    if (Array.isArray(value)) return value.map((item) => this.value(item, key))
    if (typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, this.value(v, k)]),
      )
    }
    if (typeof value === 'number') {
      if (KEEP_NUMBER_KEYS.test(key)) return value
      if (ID_KEY.test(key)) return this.fakeId(value)
      if (COORD_KEY.test(key)) return /lat/i.test(key) ? NEUTRAL_LAT : NEUTRAL_LNG
      if (DATE_KEY.test(key) && value > 1e12) return value + this.shiftMs // epoch milliseconds
      if (DATE_KEY.test(key) && value > 1e9 && value < 1e10)
        return value + Math.round(this.shiftMs / 1000) // epoch s
      // Epoch milliseconds under a non-date key, e.g. [timestamp, bpm] pairs in `heartRateValues`.
      if (Number.isInteger(value) && value > 1e12 && value < 4e12) return value + this.shiftMs
      return this.perturb(value)
    }
    if (typeof value === 'string') {
      if (ID_KEY.test(key)) return String(this.fakeId(value))
      if (DATE_KEY.test(key)) {
        const shifted = this.shiftDate(value)
        if (shifted !== null) return shifted
      }
      if (KEEP_STRING_KEYS.test(key) && ENUM_LIKE.test(value) && value.length <= 48) return value
      return 'REDACTED'
    }
    return value
  }
}
