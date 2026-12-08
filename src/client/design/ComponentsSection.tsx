import { useState } from 'react'
import { strings } from '#/client/strings'
import { Banner } from '#/client/ui/Banner'
import { Button } from '#/client/ui/Button'
import { Field } from '#/client/ui/Field'
import {
  AlertIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronIcon,
  CloseIcon,
  DialIcon,
  InfoIcon,
  PodiumIcon,
  SettingsIcon,
  TrendIcon,
  WeeksIcon,
} from '#/client/ui/icons'
import { Readout } from '#/client/ui/Readout'
import { SegmentedControl } from '#/client/ui/SegmentedControl'
import { TypeChip, TypeLabel } from '#/client/ui/SessionType'
import { TabBar } from '#/client/ui/TabBar'
import { type KmByType, WeekRow } from '#/client/ui/WeekBar'
import { ZoneBar } from '#/client/ui/ZoneBar'
import { SESSION_TYPES } from '#/domain/session-type'
import { Note, Section, SubTitle } from './Section'

/** Sample weeks (fictitious values): one of each situation, including an empty week and a race. */
const WEEKS: { week: number; km: KmByType }[] = [
  { week: 49, km: { recovery: 5.8, easy: 8, long: 18.3, intervals: 10.2 } },
  { week: 48, km: { easy: 12, long: 14.5, threshold: 9.6 } },
  { week: 47, km: { recovery: 4.8, easy: 10.5, long: 9.5, hills: 8.2 } },
  { week: 46, km: {} },
  { week: 45, km: { recovery: 5.2, easy: 13.2, race: 10 } },
  { week: 44, km: { easy: 11.4, long: 11.5, intervals: 8.8 } },
]
const GOAL_KM = 45
const SCALE_KM = 50
const ZONE_SHARES = [0.06, 0.31, 0.22, 0.36, 0.05]

const PERIODS = [
  { value: 'weeks4', label: strings.periods.weeks4 },
  { value: 'weeks12', label: strings.periods.weeks12 },
  { value: 'year', label: strings.periods.year },
  { value: 'all', label: strings.periods.all },
] as const
type Period = (typeof PERIODS)[number]['value']

const ICONS = [
  ['DialIcon', DialIcon],
  ['WeeksIcon', WeeksIcon],
  ['TrendIcon', TrendIcon],
  ['PodiumIcon', PodiumIcon],
  ['SettingsIcon', SettingsIcon],
  ['InfoIcon', InfoIcon],
  ['AlertIcon', AlertIcon],
  ['ChevronIcon', ChevronIcon],
  ['CloseIcon', CloseIcon],
  ['ArrowUpIcon', ArrowUpIcon],
  ['ArrowDownIcon', ArrowDownIcon],
] as const

const noop = () => {}

export function ComponentsSection() {
  const t = strings.design.components
  const [period, setPeriod] = useState<Period>('weeks12')

  return (
    <Section
      id="components"
      title={t.title}
      status={[{ kind: 'validated', detail: 'D-059, D-061' }]}
    >
      <SubTitle>{t.readouts}</SubTitle>
      <Readout
        size="xl"
        label={t.weekLabel}
        value="42,3"
        unit={`/ ${GOAL_KM} ${strings.units.km}`}
      />
      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4">
        <Readout label={t.vo2max} value="52,1" />
        <Readout label={t.efPace} value="5:42" unit={strings.units.perKm} />
        <Readout label={t.record5k} value="19:48" />
        <Readout label={t.record10k} value="41:12" />
      </div>
      <div className="mt-5 flex flex-wrap justify-between gap-x-4 gap-y-2">
        <Readout size="m" value="18,3" unit={strings.units.km} />
        <Readout size="m" value="1:44:37" />
        <Readout size="m" value="5:43" unit={strings.units.perKm} />
        <Readout size="m" value="142" unit={strings.units.bpm} />
      </div>

      <SubTitle>{t.chips}</SubTitle>
      <div className="flex flex-wrap gap-1.5">
        {SESSION_TYPES.map((type) => (
          <TypeChip key={type} type={type} />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-y-2 text-body-s sm:grid-cols-4">
        {SESSION_TYPES.map((type) => (
          <TypeLabel key={type} type={type} />
        ))}
      </div>

      <SubTitle>{t.weekBars}</SubTitle>
      <div>
        {WEEKS.map(({ week, km }) => (
          <WeekRow
            key={week}
            week={`${strings.weeks.prefix}${week}`}
            km={km}
            goalKm={GOAL_KM}
            scaleKm={SCALE_KM}
            selected={week === 48}
          />
        ))}
      </div>
      <Note>{t.weekBarsNote}</Note>

      <SubTitle>{t.zones}</SubTitle>
      <ZoneBar shares={ZONE_SHARES} />

      <SubTitle>{t.segmented}</SubTitle>
      <div className="max-w-sm">
        <SegmentedControl
          label={strings.periods.label}
          options={PERIODS}
          value={period}
          onChange={setPeriod}
        />
      </div>

      <SubTitle>{t.buttons}</SubTitle>
      <div className="flex flex-wrap items-center gap-3">
        <Button>{t.primary}</Button>
        <Button variant="secondary">{t.secondary}</Button>
        <Button variant="link">{t.link}</Button>
      </div>

      <SubTitle>{t.card}</SubTitle>
      <div className="card max-w-sm p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-body font-semibold">{t.cardTitle}</span>
          <ChevronIcon className="size-5 text-ink-3" />
        </div>
        <div className="mt-3 flex items-center gap-2">
          <TypeChip type="long" />
          <span className="figures text-body-s text-ink-2">dim. 6 déc. · 08:12</span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          <Readout size="m" value="18,3" unit={strings.units.km} />
          <Readout size="m" value="1:44:37" />
          <Readout size="m" value="5:43" unit={strings.units.perKm} />
          <Readout size="m" value="142" unit={strings.units.bpm} />
        </div>
      </div>
      <Note>{t.cardNote}</Note>

      <SubTitle>{t.field}</SubTitle>
      <div className="max-w-56">
        <Field label={t.goalLabel} unit={strings.units.km} inputMode="decimal" defaultValue="45" />
      </div>

      <SubTitle>{t.banners}</SubTitle>
      <div className="space-y-3">
        <Banner>{strings.banners.offline}</Banner>
        <Banner tone="error" action={{ label: strings.banners.retry, onClick: noop }}>
          {strings.banners.syncError}
        </Banner>
        <Banner action={{ label: strings.update.reload, onClick: noop }}>
          {strings.update.available}
        </Banner>
      </div>

      <SubTitle>{t.tabBar}</SubTitle>
      <div className="max-w-sm">
        <TabBar current="weeks" />
      </div>

      <SubTitle>{t.icons}</SubTitle>
      <div className="grid grid-cols-5 gap-y-4 text-ink-2">
        {ICONS.map(([name, Icon]) => (
          <span key={name} title={name} className="flex justify-center">
            <Icon />
          </span>
        ))}
      </div>
    </Section>
  )
}
