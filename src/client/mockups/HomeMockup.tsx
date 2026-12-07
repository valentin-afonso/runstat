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
import { Readout } from '#/client/ui/Readout'
import { SegmentedControl } from '#/client/ui/SegmentedControl'
import { TypeChip } from '#/client/ui/SessionType'
import type { KmByType } from '#/client/ui/WeekBar'
import { WeekBar } from '#/client/ui/WeekBar'
import { WeekDays } from '#/client/ui/WeekDays'
import { homeFixture, TODAY } from './fixtures'
import { MockupScreen } from './MockupScreen'

/**
 * Three treatments of the same home screen, to compare on the iPhone before deciding:
 * A, rules only (D-020 as validated); B, every block on a card; C, rules, with cards only for the
 * blocks that open another screen. The structure is the same in all three.
 */
export type HomeVariant = 'a' | 'b' | 'c'
export const HOME_VARIANTS = ['a', 'b', 'c'] as const

const VARIANT_OPTIONS = HOME_VARIANTS.map((value) => ({
  value,
  label: strings.mockups.homeVariants[value],
}))

/** U+2212, present in Barlow (D-054). */
const MINUS = String.fromCharCode(0x2212)

interface BlockProps {
  variant: HomeVariant
  title: ReactNode
  /** Whether the block opens another screen (last session, target race). */
  opens?: boolean
  first?: boolean
  aside?: ReactNode
  children: ReactNode
}

function Block({ variant, title, opens = false, first = false, aside, children }: BlockProps) {
  const card = variant === 'b' || (variant === 'c' && opens)
  const spacing = variant === 'b' ? (first ? 'mt-5' : 'mt-3') : first ? 'mt-5' : 'mt-8'
  const frame = card ? 'card p-4' : first ? '' : 'border-t border-rule pt-5'
  return (
    <section className={`${spacing} ${frame}`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 text-body font-semibold">{title}</h2>
        <div className="flex shrink-0 items-center gap-2">
          {aside}
          {opens && <ChevronIcon className="size-5 text-ink-3" />}
        </div>
      </div>
      <div className="mt-3">{children}</div>
    </section>
  )
}

interface HomeMockupProps {
  variant: HomeVariant
  onVariantChange: (variant: HomeVariant) => void
}

/** Accueil (features.md, D-001, D-011, D-015, D-022, D-030, D-037), on frozen fictitious data. */
export function HomeMockup({ variant, onVariantChange }: HomeMockupProps) {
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
      <div className="mb-4">
        <p className="mb-1 text-label text-ink-3">{strings.mockups.variant}</p>
        <SegmentedControl
          label={strings.mockups.variant}
          options={VARIANT_OPTIONS}
          value={variant}
          onChange={onVariantChange}
        />
      </div>

      <header className="flex items-center justify-between">
        <h1 className="text-title-l font-semibold">{t.title}</h1>
        <button type="button" aria-label={t.settings} className="-mr-2 p-2 text-ink-2">
          <SettingsIcon />
        </button>
      </header>

      <Block variant={variant} first title={t.week(week.number)}>
        <Readout
          size="xl"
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
      </Block>

      <Block
        variant={variant}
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

      <Block variant={variant} title={t.fitness}>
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

      <Block variant={variant} title={t.records}>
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

      <Block variant={variant} opens title={t.lastSession}>
        <div className="flex items-center gap-2">
          <TypeChip type={lastSession.type} />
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
