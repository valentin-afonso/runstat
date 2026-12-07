import { formatKm } from '#/client/format'
import { strings } from '#/client/strings'
import type { SessionType } from '#/domain/session-type'
import { typeColor } from './SessionType'

interface WeekDaysProps {
  /** Monday to Sunday; `null` for a rest day. Several runs on a day are summed by the caller. */
  days: readonly ({ type: SessionType; km: number } | null)[]
  /** Index of today in `days`, marked with an accent rule under its letter. */
  todayIndex?: number
}

const BAR_HEIGHT_PX = 44

/** Distance of each day of the current week (D-001), each bar in its session type's colour. */
export function WeekDays({ days, todayIndex }: WeekDaysProps) {
  const max = Math.max(...days.map((day) => day?.km ?? 0), 1)
  return (
    <div className="grid grid-cols-7 gap-1 text-center">
      {days.map((day, index) => {
        const letter = strings.dashboard.days[index]
        const today = index === todayIndex
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: the seven days never move.
          <div key={index} className="flex flex-col items-center gap-1">
            <div className="flex w-full items-end justify-center" style={{ height: BAR_HEIGHT_PX }}>
              {day && (
                <span
                  className="w-3/5 rounded-t-sm"
                  style={{ height: `${(day.km / max) * 100}%`, background: typeColor(day.type) }}
                />
              )}
            </div>
            <span className={`figures text-body-s ${day ? '' : 'text-ink-3'}`}>
              {day ? formatKm(day.km) : '–'}
            </span>
            <span
              aria-current={today ? 'date' : undefined}
              className={`border-b-2 pb-0.5 text-caption ${
                today ? 'border-accent font-semibold text-ink' : 'border-transparent text-ink-3'
              }`}
            >
              {letter}
            </span>
          </div>
        )
      })}
    </div>
  )
}
