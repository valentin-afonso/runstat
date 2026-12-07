import {
  daysBetween,
  formatDayMonth,
  formatDuration,
  formatKm,
  formatNumber,
  formatPace,
  formatShortDate,
} from '#/client/format'
import { strings } from '#/client/strings'
import { CountdownBadge } from '#/client/ui/CountdownBadge'
import { ChevronIcon, SettingsIcon } from '#/client/ui/icons'
import { Readout } from '#/client/ui/Readout'
import { TypeChip } from '#/client/ui/SessionType'
import type { KmByType } from '#/client/ui/WeekBar'
import { WeekBar } from '#/client/ui/WeekBar'
import { WeekDays } from '#/client/ui/WeekDays'
import { homeFixture, TODAY } from './fixtures'
import { MockupScreen } from './MockupScreen'

/** U+2212, present in Barlow (D-054). */
const MINUS = String.fromCharCode(0x2212)

/** Accueil (features.md, D-001, D-011, D-015, D-022, D-030, D-037), on frozen fictitious data. */
export function HomeMockup() {
  const t = strings.dashboard
  const u = strings.units
  const { week, race, vo2max, efPace, records, longestRun, lastSession } = homeFixture

  const kmByType: KmByType = {}
  for (const day of week.days) {
    if (day) kmByType[day.type] = (kmByType[day.type] ?? 0) + day.km
  }
  const weekKm = Object.values(kmByType).reduce((sum, km) => sum + (km ?? 0), 0)
  const trend = efPace.trendSecondsPerKm
  const trendText = t.efTrend(`${trend < 0 ? MINUS : '+'}${Math.abs(trend)}`, efPace.trendDays)

  return (
    <MockupScreen tab="home">
      <header className="flex items-center justify-between pt-2">
        <h1 className="text-title-l font-semibold">{t.title}</h1>
        <button type="button" aria-label={t.settings} className="-mr-2 p-2 text-ink-2">
          <SettingsIcon />
        </button>
      </header>

      <section className="mt-5">
        <Readout
          size="xl"
          label={t.week(week.number)}
          value={formatKm(weekKm)}
          unit={`/ ${formatNumber(week.goalKm)} ${u.km}`}
        />
        <div className="mt-3">
          <WeekBar
            km={kmByType}
            goalKm={week.goalKm}
            scaleKm={Math.max(week.goalKm, weekKm) * 1.1}
          />
        </div>
        <div className="mt-5">
          <WeekDays days={week.days} todayIndex={week.todayIndex} />
        </div>
      </section>

      <section className="mt-6 flex items-center justify-between gap-3 border-t border-rule pt-4">
        <div className="min-w-0">
          <p className="font-semibold">{race.name}</p>
          <p className="figures text-body-s text-ink-2">
            {formatShortDate(race.date)} · {t.goal} {formatDuration(race.goalSeconds)} ·{' '}
            {t.predicted} {formatDuration(race.predictedSeconds)}
          </p>
        </div>
        <CountdownBadge days={daysBetween(TODAY, race.date)} />
      </section>

      <section className="mt-4 grid grid-cols-2 gap-4 border-t border-rule pt-4">
        <Readout
          label={t.vo2max}
          value={formatNumber(vo2max.value, 1)}
          caption={t.vo2maxSource[vo2max.source]}
        />
        <Readout
          label={t.efPace}
          value={formatPace(efPace.secondsPerKm)}
          unit={u.perKm}
          caption={
            <>
              <span className="figures">{trendText}</span>
              <br />
              {t.confidence[efPace.confidence]}
            </>
          }
        />
      </section>

      <section className="mt-4 border-t border-rule pt-4">
        <h2 className="text-label text-ink-2">{t.records}</h2>
        <div className="mt-1 grid grid-cols-3 gap-3">
          {records.map((record) => (
            <Readout
              key={record.distance}
              label={record.distance}
              value={formatDuration(record.seconds)}
              caption={
                record.race
                  ? `${formatDayMonth(record.date)} · ${t.race}`
                  : formatDayMonth(record.date)
              }
            />
          ))}
          <Readout
            label={t.longestRun}
            value={formatKm(longestRun.km)}
            unit={u.km}
            caption={formatDayMonth(longestRun.date)}
          />
        </div>
      </section>

      <section className="mt-4 border-t border-rule pt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-label text-ink-2">{t.lastSession}</h2>
          <ChevronIcon className="size-5 text-ink-3" />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <TypeChip type={lastSession.type} />
          <span className="figures text-body-s text-ink-2">
            {formatShortDate(lastSession.date)} · {lastSession.startTime}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-2">
          <Readout size="m" value={formatKm(lastSession.km)} unit={u.km} />
          <Readout size="m" value={formatDuration(lastSession.seconds)} />
          <Readout
            size="m"
            value={formatPace(lastSession.seconds / lastSession.km)}
            unit={u.perKm}
          />
          <Readout size="m" value={String(lastSession.avgHr)} unit={u.bpm} />
        </div>
      </section>
    </MockupScreen>
  )
}
