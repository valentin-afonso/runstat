import { formatKm } from '#/client/format'
import { strings } from '#/client/strings'
import { SESSION_TYPES, type SessionType } from '#/domain/session-type'
import { typeColor } from './SessionType'

export type KmByType = Partial<Record<SessionType, number>>

interface WeekBarProps {
  km: KmByType
  goalKm: number
  /** Distance that fills the whole track, shared by every bar of a list. */
  scaleKm: number
}

/**
 * Week distance stacked by session type (D-014), segments always in the scale's order with 2 px
 * black separators (D-056), and the weekly goal as an accent tick (D-032).
 */
export function WeekBar({ km, goalKm, scaleKm }: WeekBarProps) {
  const parts = SESSION_TYPES.filter((type) => (km[type] ?? 0) > 0).map((type) => ({
    type,
    km: km[type] ?? 0,
  }))
  const total = parts.reduce((sum, part) => sum + part.km, 0)
  const label = parts
    .map((part) => `${strings.sessionTypes[part.type]} ${formatKm(part.km)} ${strings.units.km}`)
    .join(', ')

  return (
    <div
      role="img"
      aria-label={label || `0 ${strings.units.km}`}
      className="relative h-2.5 bg-track"
    >
      <div className="flex h-full gap-0.5 bg-bg" style={{ width: `${(total / scaleKm) * 100}%` }}>
        {parts.map((part) => (
          <span
            key={part.type}
            className="h-full"
            style={{ flexGrow: part.km, flexBasis: 0, background: typeColor(part.type) }}
          />
        ))}
      </div>
      <span
        aria-hidden="true"
        className="absolute -inset-y-1.5 -ml-px w-0.5 bg-accent"
        style={{ left: `${(goalKm / scaleKm) * 100}%` }}
      />
    </div>
  )
}

interface WeekRowProps extends WeekBarProps {
  week: string
  /** Second line under the week number, such as the countdown to a target race (S-6). */
  note?: string
  selected?: boolean
}

/** A row of the Semaines list; the open week gets an accent rule and a heavier weight. */
export function WeekRow({ week, note, selected = false, ...bar }: WeekRowProps) {
  const total = Object.values(bar.km).reduce((sum, km) => sum + (km ?? 0), 0)
  return (
    <div
      aria-current={selected ? 'true' : undefined}
      // Fixed side columns: every bar of a list gets the same width, so goal ticks line up.
      className={`grid grid-cols-[3rem_minmax(0,1fr)_4.75rem] items-center gap-3 border-l-2 py-1.5 pl-2 ${
        selected ? 'border-accent font-semibold' : 'border-transparent'
      }`}
    >
      <span className="flex flex-col">
        <span className={`figures ${selected ? 'text-ink' : 'text-ink-2'}`}>{week}</span>
        {note && <span className="figures text-caption font-normal text-ink-3">{note}</span>}
      </span>
      <WeekBar {...bar} />
      <span className={`figures text-right ${total > 0 ? '' : 'text-ink-3'}`}>
        {formatKm(total)} {strings.units.km}
      </span>
    </div>
  )
}
