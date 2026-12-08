import { useNavigate, useRouter } from '@tanstack/react-router'
import { type ReactNode, useMemo, useState } from 'react'
import {
  formatDuration,
  formatKm,
  formatLongDate,
  formatNumber,
  formatPace,
  formatPercent,
} from '#/client/format'
import { strings } from '#/client/strings'
import { Button } from '#/client/ui/Button'
import { ChevronIcon } from '#/client/ui/icons'
import { ProfileChart, type ProfileStrip } from '#/client/ui/ProfileChart'
import { navigateWithTransition } from '#/client/ui/page-transition'
import { Readout } from '#/client/ui/Readout'
import { RouteTrace } from '#/client/ui/RouteTrace'
import { SegmentedControl } from '#/client/ui/SegmentedControl'
import { TypePicker } from '#/client/ui/TypePicker'
import { ZoneBar } from '#/client/ui/ZoneBar'
import { EF_LIMIT_BPM, HR_ZONE_FLOORS, type Lap } from './activity'
import { type ClassificationRule, findSession, type MockSession } from './fixtures'
import { MockupScreen } from './MockupScreen'
import { mockupNavigation } from './navigation'
import { setSessionType, useSessionTypes } from './session-types'

const t = strings.activity
const u = strings.units

/** A titled reading of the page (D-061): on the black, after a rule and space, never a card. */
function Section({
  title,
  aside,
  children,
}: {
  title: string
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="mt-8 border-t border-rule pt-5" aria-label={title}>
      <div className="flex min-h-10 items-center justify-between gap-3">
        <h2 className="text-body font-semibold">{title}</h2>
        {aside}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  )
}

/** Why the cascade gave the automatic type (business-rules.md §3, D-044: shown on the page). */
function reasonOf(rule: ClassificationRule, km: number): string {
  const r = t.reasons
  switch (rule.kind) {
    case 'race-event':
      return r.raceEvent
    case 'structured':
      return rule.structure.kind === 'intervals'
        ? r.intervals(rule.structure.reps, formatNumber(rule.structure.repM))
        : r.threshold(rule.structure.blocks, rule.structure.blockKm)
    case 'recovery-effect':
      return r.recovery
    case 'climb':
      return r.climb(rule.metersPerKm)
    case 'long':
      return r.long(formatKm(km), formatKm(rule.averageKm))
    case 'hard-zones':
      return r.hardZones(formatPercent(rule.share))
    case 'default':
      return r.default
  }
}

/** Page of a session (features.md, D-038), pushed from the week sheet or the home screen. */
export function ActivityMockup({ id }: { id: string }) {
  const session = findSession(id)
  const router = useRouter()
  const navigate = useNavigate()
  // Read once: where the page was pushed from decides the back button.
  const [pushed] = useState(() =>
    mockupNavigation.pushed?.sessionId === id ? mockupNavigation.pushed : null,
  )

  const back = () => {
    if (pushed) {
      navigateWithTransition(router, 'pop', () => router.history.back())
    } else if (session) {
      // Deep link: back leads to the session's week, its sheet open.
      mockupNavigation.sheet = { weekId: session.weekId, detent: 'half' }
      navigateWithTransition(router, 'pop', () =>
        navigate({ to: '/mockups/weeks', search: { week: session.weekId }, replace: true }),
      )
    } else {
      navigate({ to: '/mockups/weeks', search: {}, replace: true })
    }
  }
  const backLabel = pushed?.from === 'home' ? t.backToHome : t.backToWeek(session?.weekNumber ?? 0)

  return (
    <MockupScreen>
      <div className="sticky top-[env(safe-area-inset-top)] z-5 -mx-5 flex h-11 items-center bg-bg px-2">
        <button
          type="button"
          onClick={back}
          className="flex min-h-11 cursor-pointer items-center gap-0.5 pr-3 text-accent transition-opacity duration-(--motion-fast) active:opacity-60"
        >
          <ChevronIcon className="size-6 rotate-180" strokeWidth={2.1} />
          <span>{session ? backLabel : strings.weeks.title}</span>
        </button>
      </div>
      {session ? (
        <ActivityPage session={session} />
      ) : (
        <p className="mt-4 text-ink-2">{t.notFound}</p>
      )}
    </MockupScreen>
  )
}

function ActivityPage({ session }: { session: MockSession }) {
  const { detail } = session
  const { typeOf, isCorrected } = useSessionTypes()
  const corrected = isCorrected(session)
  const reason = reasonOf(session.rule, session.km)
  const efShare = detail.zones[0] + detail.zones[1]

  return (
    <>
      <h1 className="mt-1 text-title-l font-semibold">{formatLongDate(session.date)}</h1>
      <p className="figures mt-1 text-body-s text-ink-2">
        {session.startTime} · {t.road}
      </p>

      <div className="mt-5">
        <Readout size="xl" value={formatKm(session.km)} unit={u.km} />
      </div>
      <div className="mt-5 grid grid-cols-3 gap-x-4 gap-y-4">
        <Readout size="m" label={t.time} value={formatDuration(session.seconds)} />
        <Readout
          size="m"
          label={t.avgPace}
          value={formatPace(session.seconds / session.km)}
          unit={u.perKm}
        />
        <Readout size="m" label={t.avgHr} value={formatNumber(session.avgHr)} unit={u.bpm} />
        <Readout size="m" label={t.maxHr} value={formatNumber(detail.maxHr)} unit={u.bpm} />
        <Readout size="m" label={t.climb} value={formatNumber(session.climbM)} unit={u.meters} />
        <Readout size="m" label={t.cadence} value={formatNumber(detail.spm)} unit={u.spm} />
      </div>

      <Section title={t.type}>
        <TypePicker
          label={t.typeLabel}
          value={typeOf(session)}
          onChange={(type) => setSessionType(session, type)}
        />
        <p aria-live="polite" className="mt-3 text-body-s text-ink-2">
          {corrected
            ? `${t.corrected}. ${t.autoWas(strings.sessionTypes[session.autoType])} ${reason}`
            : `${t.auto} : ${reason}`}
        </p>
        {corrected && (
          <Button
            variant="link"
            className="mt-2 text-body-s"
            onClick={() => setSessionType(session, session.autoType)}
          >
            {t.resetType}
          </Button>
        )}
      </Section>

      <RouteAndProfile session={session} />

      <Section title={t.zones}>
        <Readout
          label={t.efShare}
          value={formatNumber(efShare * 100)}
          unit="%"
          caption={t.efLimit(EF_LIMIT_BPM)}
        />
        <div className="mt-4">
          <ZoneBar shares={detail.zones} />
        </div>
        <table className="figures mt-3 w-full text-body-s">
          <tbody className="divide-y divide-rule">
            {detail.zones.map((share, zone) => {
              const floor = HR_ZONE_FLOORS[zone]
              const next = HR_ZONE_FLOORS[zone + 1]
              const range =
                zone === 0
                  ? t.zoneRangeBelow(next)
                  : next === undefined
                    ? t.zoneRangeAbove(floor)
                    : `${floor}–${next - 1}`
              return (
                <tr key={floor}>
                  <th scope="row" className="py-2 text-left font-normal">
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="size-2.5 rounded-full"
                        style={{ background: `var(--color-zone-${zone + 1})` }}
                      />
                      Z{zone + 1}
                    </span>
                  </th>
                  <td className="py-2 text-ink-2">
                    {range} {u.bpm}
                  </td>
                  <td className="py-2 text-right">{formatDuration(share * session.seconds)}</td>
                  <td className="w-12 py-2 text-right text-ink-2">{formatPercent(share)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Section>

      <Laps session={session} />

      {/* D-062: text only, no logo, only for sessions from Garmin (never in the demo). */}
      <p className="mt-10 text-label text-ink-3">{t.source}</p>
    </>
  )
}

/** Route and profile share the point being read: their own state, so the rest does not redraw. */
function RouteAndProfile({ session }: { session: MockSession }) {
  const { detail } = session
  const [cursor, setCursor] = useState<number | null>(null)

  const km = useMemo(() => detail.samples.map((s) => s.km), [detail])
  const strips = useMemo((): ProfileStrip[] => {
    const pace = detail.samples.map((s) => s.secondsPerKm)
    const hr = detail.samples.map((s) => s.hr)
    const altitude = detail.samples.map((s) => s.altitudeM)
    const range = (label: string, values: number[], format: (v: number) => string, unit: string) =>
      t.range(label, format(Math.min(...values)), format(Math.max(...values)), unit)
    return [
      {
        id: 'pace',
        label: t.pace,
        values: pace,
        format: formatPace,
        unit: u.perKm,
        tick: 15,
        inverted: true,
        description: range(t.pace, pace, formatPace, u.perKm),
        summary: (
          <>
            <span className="font-medium">{formatPace(session.seconds / session.km)}</span>
            <span className="ml-1 text-label text-ink-2">
              {u.perKm} {t.average}
            </span>
          </>
        ),
      },
      {
        id: 'hr',
        label: t.hr,
        values: hr,
        format: (v) => formatNumber(v),
        unit: u.bpm,
        tick: 10,
        description: range(t.hr, hr, (v) => formatNumber(v), u.bpm),
        summary: (
          <>
            <span className="font-medium">{formatNumber(session.avgHr)}</span>
            <span className="ml-1 text-label text-ink-2">
              {u.bpm} {t.average}
            </span>
          </>
        ),
      },
      {
        id: 'altitude',
        label: t.altitude,
        values: altitude,
        format: (v) => formatNumber(v),
        unit: u.meters,
        tick: 10,
        area: true,
        description: range(t.altitude, altitude, (v) => formatNumber(v), u.meters),
        summary: (
          <>
            <span className="text-label text-ink-2">{t.climb}</span>
            <span className="ml-1 font-medium">{formatNumber(session.climbM)}</span>
            <span className="ml-1 text-label text-ink-2">{u.meters}</span>
          </>
        ),
      },
    ]
  }, [detail, session])

  return (
    <>
      <Section title={t.route}>
        <RouteTrace
          points={detail.route}
          cursor={cursor}
          label={t.routeLabel(formatKm(session.km))}
        />
        <p className="mt-2 flex items-center gap-2 text-label text-ink-2">
          <span aria-hidden="true" className="size-3 rounded-full border-2 border-ink" />
          {t.start}
        </p>
        <p className="mt-1 text-label text-ink-3">{t.routeNote}</p>
      </Section>

      <Section title={t.profile}>
        <ProfileChart
          km={km}
          strips={strips}
          cursor={cursor}
          onCursor={setCursor}
          caption={cursor === null ? t.profileHint : t.atKm(formatNumber(km[cursor], 2))}
        />
      </Section>
    </>
  )
}

const lapLabel = (lap: Lap) =>
  lap.kind === 'auto'
    ? formatNumber(lap.number)
    : lap.kind === 'active'
      ? t.lapKinds.active(lap.number)
      : t.lapKinds[lap.kind]

/** Laps as recorded, or per kilometre when the laps were the steps of a structured session. */
function Laps({ session }: { session: MockSession }) {
  const { detail } = session
  const [view, setView] = useState<'laps' | 'splits'>('laps')
  const laps = view === 'laps' ? detail.laps : detail.splits
  const c = t.columns

  return (
    <Section
      title={t.laps}
      aside={
        detail.structure && (
          <div className="w-36">
            <SegmentedControl
              label={t.lapsView}
              options={[
                { value: 'laps', label: t.lapsOptions.laps },
                { value: 'splits', label: t.lapsOptions.splits },
              ]}
              value={view}
              onChange={setView}
            />
          </div>
        )
      }
    >
      <table className="figures w-full text-body-s">
        <thead className="text-label text-ink-2">
          <tr>
            <th scope="col" className="pb-1 text-left font-normal">
              {c.lap}
            </th>
            <th scope="col" className="w-12 pb-1 text-right font-normal">
              {c.km}
            </th>
            <th scope="col" className="w-16 pb-1 text-right font-normal">
              {c.time}
            </th>
            <th scope="col" className="w-14 pb-1 text-right font-normal">
              {c.pace}
            </th>
            <th scope="col" className="w-11 pb-1 text-right font-normal">
              {c.hr}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-rule border-t border-rule">
          {laps.map((lap, index) => {
            const effort = lap.kind === 'active' || lap.kind === 'auto'
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: laps never move within a view.
              <tr key={index} className={effort ? '' : 'text-ink-2'}>
                <th
                  scope="row"
                  className={`py-2 text-left ${lap.kind === 'active' ? 'font-semibold' : 'font-normal'}`}
                >
                  {lapLabel(lap)}
                </th>
                <td className="py-2 text-right">{formatNumber(lap.km, 2)}</td>
                <td className="py-2 text-right">{formatDuration(lap.seconds)}</td>
                <td className="py-2 text-right">{formatPace(lap.seconds / lap.km)}</td>
                <td className="py-2 text-right">{lap.avgHr}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Section>
  )
}
