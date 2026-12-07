/**
 * The seven session types (D-012), one per session, ordered from easiest to hardest with the race
 * last. This order is also the order of the segments in a stacked week bar (D-055, D-056).
 */
export const SESSION_TYPES = [
  'recovery',
  'easy',
  'long',
  'hills',
  'threshold',
  'intervals',
  'race',
] as const

export type SessionType = (typeof SESSION_TYPES)[number]
