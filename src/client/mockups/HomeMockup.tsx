import { useNavigate, useRouter } from '@tanstack/react-router'
import type { ReactNode } from 'react'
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
import { ConfidenceMeter } from '#/client/ui/ConfidenceMeter'
import { CountdownBadge } from '#/client/ui/CountdownBadge'
import { ChevronIcon, SettingsIcon } from '#/client/ui/icons'
import { isPlainClick, navigateWithTransition } from '#/client/ui/page-transition'
import { Readout } from '#/client/ui/Readout'
import { TypeChip } from '#/client/ui/SessionType'
import type { KmByType } from '#/client/ui/WeekBar'
import { WeekBar } from '#/client/ui/WeekBar'
import { WeekDays } from '#/client/ui/WeekDays'
import { addDays } from './calendar'
import { homeFixture, TODAY, weeksFixture } from './fixtures'
import { MockupScreen } from './MockupScreen'
import { mockupNavigation } from './navigation'
import { useSessionTypes } from './session-types'

/** U+2212, present in Barlow (D-054). */
const MINUS = String.fromCharCode(0x2212)

interface BlockProps {
  title: ReactNode
  /** Whether the block opens another screen (last session, target race). */
  opens?: boolean
  /** Opens the screen, when it exists in the mockups; the block is then a link. */
  link?: { href: string; onOpen: () => void }
  first?: boolean
  aside?: ReactNode
  children: ReactNode
}

/**
 * A titled block of the home screen (D-061): readouts are separated by a rule and space, and only a
 * block that opens another screen sits on a card, which tells that it can be touched.
 */
function Block({ title, opens = false, link, first = false, aside, children }: BlockProps) {
  const frame = opens ? 'mt-8 card p-4' : first ? 'mt-5' : 'mt-8 border-t border-rule pt-5'
  const content = (
    <>
      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 text-body font-semibold">{title}</h2>
        <div className="flex shrink-0 items-center gap-2">
          {aside}
          {opens && <ChevronIcon className="size-5 text-ink-3" />}
        </div>
      </div>
      <div className="mt-3">{children}</div>
    </>
  )
  return link ? (
    <a
      href={link.href}
      className={`${frame} block transition-opacity duration-(--motion-fast) active:opacity-70`}
      onClick={(event) => {
        if (!isPlainClick(event)) return
        event.preventDefault()
        link.onOpen()
      }}
    >
      {content}
    </a>
  ) : (
    <section className={frame}>{content}</section>
  )
}

/** Accueil (features.md, D-001, D-011, D-015, D-022, D-030, D-037), on frozen fictitious data. */
export function HomeMockup() {
  const t = strings.dashboard
  const u = strings.units
  const { week, todayIndex, race, vo2max, efPace, records, longestRun } = homeFixture
  const { typeOf } = useSessionTypes()
  const router = useRouter()
  const navigate = useNavigate()
  const goalKm = week.goalKm ?? weeksFixture.defaultGoalKm
  const lastSession = week.sessions[week.sessions.length - 1]
  const lastHref = router.buildLocation({
    to: '/mockups/activities/$id',
    params: { id: lastSession.id },
  }).href

  // Distance of each day, Monday to Sunday (D-021), in the type of its session.
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(week.monday, index)
    const runs = week.sessions.filter((session) => session.date === date)
    if (runs.length === 0) return null
    const km = runs.reduce((sum, run) => sum + run.km, 0)
    const longest = runs.reduce((a, b) => (b.km > a.km ? b : a))
    return { type: typeOf(longest), km }
  })

  const kmByType: KmByType = {}
  for (const session of week.sessions) {
    const type = typeOf(session)
    kmByType[type] = (kmByType[type] ?? 0) + session.km
  }
  const weekKm = Object.values(kmByType).reduce((sum, km) => sum + (km ?? 0), 0)
  const trend = efPace.trendSecondsPerKm
  const trendText = t.efTrend(`${trend < 0 ? MINUS : '+'}${Math.abs(trend)}`, efPace.trendDays)

  const recordRows = [
    ...records.map((record) => ({
      label: record.distance,
      value: formatDuration(record.seconds),
      unit: '',
      note: record.race
        ? `${formatDayMonth(record.date)} · ${t.race}`
        : formatDayMonth(record.date),
    })),
    {
      label: t.longestRun,
      value: formatKm(longestRun.km),
      unit: u.km,
      note: formatDayMonth(longestRun.date),
    },
  ]

  return (
    <MockupScreen tab="home">
      <header className="flex items-center justify-between">
        <h1 className="text-title-l font-semibold">{t.title}</h1>
        <button type="button" aria-label={t.settings} className="-mr-2 p-2 text-ink-2">
          <SettingsIcon />
        </button>
      </header>

      <Block first title={t.week(week.number)}>
        <Readout size="xl" value={formatKm(weekKm)} unit={`/ ${formatNumber(goalKm)} ${u.km}`} />
        <div className="mt-3">
          <WeekBar km={kmByType} goalKm={goalKm} scaleKm={Math.max(goalKm, weekKm) * 1.1} />
        </div>
        <div className="mt-5">
          <WeekDays days={days} todayIndex={todayIndex} />
        </div>
      </Block>

      <Block
        opens
        title={race.name}
        aside={<CountdownBadge days={daysBetween(TODAY, race.date)} />}
      >
        <p className="text-body-s text-ink-2">{formatShortDate(race.date)}</p>
        <div className="mt-3 grid grid-cols-2 gap-4">
          <Readout label={t.goalLabel} value={formatDuration(race.goalSeconds)} />
          <Readout label={t.predictedLabel} value={formatDuration(race.predictedSeconds)} />
        </div>
      </Block>

      <Block title={t.fitness}>
        <div className="grid grid-cols-2 gap-4">
          <Readout
            label={t.vo2max}
            value={formatNumber(vo2max.value, 1)}
            caption={vo2max.source === 'garmin' ? undefined : t.vo2maxSource[vo2max.source]}
          />
          <Readout
            label={t.efPace}
            value={formatPace(efPace.secondsPerKm)}
            unit={u.perKm}
            caption={
              <span className="inline-flex flex-wrap items-center gap-x-2">
                <span className="figures">{trendText}</span>
                <span className="inline-flex items-center gap-1">
                  {t.confidenceLabel} <ConfidenceMeter level={efPace.confidence} />
                </span>
              </span>
            }
          />
        </div>
      </Block>

      <Block title={t.records}>
        <dl className="divide-y divide-rule">
          {recordRows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-2 first:pt-0 last:pb-0"
            >
              <dt className="text-body-s text-ink-2">{row.label}</dt>
              <dd className="figures text-right text-readout-m font-medium">
                {row.value}
                {row.unit && <span className="ml-1 text-label text-ink-2">{row.unit}</span>}
              </dd>
              <dd className="col-span-2 text-label text-ink-2">{row.note}</dd>
            </div>
          ))}
        </dl>
      </Block>

      <Block
        opens
        title={t.lastSession}
        link={{
          href: lastHref,
          onOpen: () => {
            mockupNavigation.pushed = { sessionId: lastSession.id, from: 'home' }
            navigateWithTransition(router, 'push', () =>
              navigate({ to: '/mockups/activities/$id', params: { id: lastSession.id } }),
            )
          },
        }}
      >
        <div className="flex items-center gap-2">
          <TypeChip type={typeOf(lastSession)} />
          <span className="figures text-body-s text-ink-2">
            {formatShortDate(lastSession.date)} · {lastSession.startTime}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          <Readout size="m" value={formatKm(lastSession.km)} unit={u.km} />
          <Readout size="m" value={formatDuration(lastSession.seconds)} />
          <Readout
            size="m"
            value={formatPace(lastSession.seconds / lastSession.km)}
            unit={u.perKm}
          />
          <Readout size="m" value={String(lastSession.avgHr)} unit={u.bpm} />
        </div>
      </Block>
    </MockupScreen>
  )
}
