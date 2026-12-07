import { strings } from '#/client/strings'
import type { SessionType } from '#/domain/session-type'

/** CSS colour of a session type (D-055). */
export const typeColor = (type: SessionType) => `var(--color-type-${type})`

/** Filled chip: black text on the type colour (contrast ≥ 5.8, D-035). */
export function TypeChip({ type }: { type: SessionType }) {
  return (
    <span
      className="inline-block rounded-full px-2.5 py-1.5 text-label leading-none font-semibold text-bg"
      style={{ background: typeColor(type) }}
    >
      {strings.sessionTypes[type]}
    </span>
  )
}

/** Dot and name, for lists: the type stays readable without its colour (D-056). */
export function TypeLabel({ type }: { type: SessionType }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className="size-2.5 shrink-0 rounded-full"
        style={{ background: typeColor(type) }}
      />
      {strings.sessionTypes[type]}
    </span>
  )
}
