import { Link, useNavigate, useRouter, useSearch } from '@tanstack/react-router'
import { useId, useRef, useState } from 'react'
import {
  daysBetween,
  formatDuration,
  formatHoursMinutes,
  formatKm,
  formatMonthTitle,
  formatNumber,
  formatPace,
  formatPercent,
  formatShortDate,
  formatWeekdayDay,
  formatWeekRange,
} from '#/client/format'
import { strings } from '#/client/strings'
import { BottomSheet, type Detent, unlockPageScroll } from '#/client/ui/BottomSheet'
import { Button } from '#/client/ui/Button'
import { CountdownBadge } from '#/client/ui/CountdownBadge'
import { Field } from '#/client/ui/Field'
import { ChevronIcon } from '#/client/ui/icons'
import { PullToRefresh } from '#/client/ui/PullToRefresh'
import { isPlainClick, navigateWithTransition } from '#/client/ui/page-transition'
import { Readout } from '#/client/ui/Readout'
import { TypeLabel } from '#/client/ui/SessionType'
import { type KmByType, WeekBar, WeekRow } from '#/client/ui/WeekBar'
import { ZoneBar } from '#/client/ui/ZoneBar'
import { SESSION_TYPES, type SessionType } from '#/domain/session-type'
import { addDays, isoWeekOf, mondayOf, monthOfWeek, weeksBetween } from './calendar'
import { type MockSession, type MockWeek, TODAY, weeksFixture } from './fixtures'
import { MockupScreen } from './MockupScreen'
import { mockupNavigation } from './navigation'
import { useSessionTypes } from './session-types'

const { defaultGoalKm, race, weeks } = weeksFixture
const RACE_MONDAY = mondayOf(isoWeekOf(race.date))
/** Weeks numbered S-8 … S-1 before the race week (D-022). */
const RACE_BUILD_UP_WEEKS = 8
const CURRENT_YEAR = Number(TODAY.slice(0, 4))
/** Simulated sync of the mockup's pull-to-refresh. */
const SYNC_MS = 1200

type TypeOf = (session: MockSession) => SessionType

function kmByTypeOf(sessions: readonly MockSession[], typeOf: TypeOf): KmByType {
  const km: KmByType = {}
  for (const session of sessions) {
    const type = typeOf(session)
    km[type] = (km[type] ?? 0) + session.km
  }
  return km
}

const totalKm = (sessions: readonly MockSession[]) =>
  sessions.reduce((sum, session) => sum + session.km, 0)

/** Week figures (business-rules.md §4.3): heart rate and zones weighted by time (D-044). */
function summarize(sessions: readonly MockSession[]) {
  if (sessions.length === 0) return null
  const seconds = sessions.reduce((sum, s) => sum + s.seconds, 0)
  const km = totalKm(sessions)
  const zones = [0, 1, 2, 3, 4].map(
    (zone) => sessions.reduce((sum, s) => sum + s.zones[zone] * s.seconds, 0) / seconds,
  )
  return {
    km,
    seconds,
    climbM: sessions.reduce((sum, s) => sum + s.climbM, 0),
    avgHr: sessions.reduce((sum, s) => sum + s.avgHr * s.seconds, 0) / seconds,
    secondsPerKm: seconds / km,
    // Time under the EF limit, i.e. the top of zone 2 (D-014, D-029).
    efShare: zones[0] + zones[1],
    zones,
  }
}

function beforeRace(monday: string): number | null {
  const n = weeksBetween(monday, RACE_MONDAY)
  return n >= 1 && n <= RACE_BUILD_UP_WEEKS ? n : null
}

/** Weeks grouped by month, most recent first (D-032); a week goes to the month of its Thursday. */
function byMonth(list: readonly MockWeek[]) {
  const months: { id: string; weeks: MockWeek[] }[] = []
  for (const week of list) {
    const id = monthOfWeek(week.monday)
    const last = months[months.length - 1]
    if (last?.id === id) last.weeks.push(week)
    else months.push({ id, weeks: [week] })
  }
  return months
}

const MONTHS = byMonth(weeks)
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** Semaines (features.md, D-032, D-038) with the week sheet, on frozen fictitious data. */
export function WeeksMockup() {
  const t = strings.weeks
  const u = strings.units
  const { week: openId } = useSearch({ from: '/mockups/weeks' })
  const navigate = useNavigate()
  const router = useRouter()
  const { typeOf } = useSessionTypes()
  const [goals, setGoals] = useState<Record<string, number>>(() =>
    Object.fromEntries(weeks.flatMap((w) => (w.goalKm === undefined ? [] : [[w.id, w.goalKm]]))),
  )
  const goalOf = (week: MockWeek) => goals[week.id] ?? defaultGoalKm

  const open = weeks.find((week) => week.id === openId)
  const scaleKm = Math.max(...weeks.map((w) => Math.max(totalKm(w.sessions), goalOf(w)))) * 1.05
  const raceInDays = daysBetween(TODAY, race.date)
  const currentBeforeRace = beforeRace(weeks[0].monday)

  const close = () => {
    mockupNavigation.sheet = null
    if (mockupNavigation.weekFromList === openId) {
      mockupNavigation.weekFromList = null
      router.history.back()
    } else {
      navigate({ to: '/mockups/weeks', search: {}, replace: true })
    }
  }

  const setGoal = (id: string, km: number | null) =>
    setGoals((current) => {
      const { [id]: _, ...rest } = current
      return km === null || km === defaultGoalKm ? rest : { ...rest, [id]: km }
    })

  return (
    <>
      <MockupScreen tab="weeks" inert={open !== undefined}>
        <PullToRefresh enabled={open === undefined} onRefresh={() => wait(SYNC_MS)} />
        <h1 className="text-title-l font-semibold">{t.title}</h1>

        {currentBeforeRace !== null && (
          // Opens the race in Records & courses: a card (D-061).
          <div className="card mt-5 flex items-center gap-3 p-4">
            <CountdownBadge days={raceInDays} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{race.name}</p>
              <p className="text-label text-ink-2">{t.raceDate(formatShortDate(race.date))}</p>
            </div>
            <ChevronIcon className="size-5 shrink-0 text-ink-3" />
          </div>
        )}

        {MONTHS.map((month) => {
          const monthKm = month.weeks.reduce((sum, w) => sum + totalKm(w.sessions), 0)
          return (
            <section key={month.id} aria-label={formatMonthTitle(month.id, CURRENT_YEAR)}>
              <h2 className="sticky top-[env(safe-area-inset-top)] z-[5] flex items-baseline justify-between border-b border-rule bg-bg pt-6 pb-2">
                <span className="text-body font-semibold">
                  {formatMonthTitle(month.id, CURRENT_YEAR)}
                </span>
                <span className="figures text-body-s text-ink-2">
                  {formatKm(monthKm)} {u.km}
                </span>
              </h2>
              <ul className="mt-1">
                {month.weeks.map((week) => {
                  const countdown = beforeRace(week.monday)
                  return (
                    <li key={week.id}>
                      <Link
                        to="/mockups/weeks"
                        search={{ week: week.id }}
                        onClick={() => {
                          mockupNavigation.weekFromList = week.id
                          mockupNavigation.sheet = null
                        }}
                        className="-mx-2 block rounded-md px-2 py-1 transition-colors duration-(--motion-fast) active:bg-raised"
                      >
                        <WeekRow
                          week={t.label(week.number)}
                          note={countdown === null ? undefined : t.beforeRace(countdown)}
                          km={kmByTypeOf(week.sessions, typeOf)}
                          goalKm={goalOf(week)}
                          scaleKm={scaleKm}
                          selected={week.id === openId}
                        />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </MockupScreen>

      {open && (
        <WeekSheet
          key={open.id}
          week={open}
          typeOf={typeOf}
          goalKm={goalOf(open)}
          onGoalChange={(km) => setGoal(open.id, km)}
          onDismissed={close}
        />
      )}
    </>
  )
}

interface WeekSheetProps {
  week: MockWeek
  typeOf: TypeOf
  goalKm: number
  /** `null` goes back to the default goal (D-022). */
  onGoalChange: (km: number | null) => void
  onDismissed: () => void
}

/** Sheet of a week (D-038): totals and sessions at half height, the rest at full height. */
function WeekSheet({ week, typeOf, goalKm, onGoalChange, onDismissed }: WeekSheetProps) {
  const t = strings.weeks.detail
  const u = strings.units
  const titleId = useId()
  const router = useRouter()
  const navigate = useNavigate()
  // Coming back from a session page: shown again as it was left (D-063), read once.
  const [restore] = useState(() =>
    mockupNavigation.sheet?.weekId === week.id ? mockupNavigation.sheet : null,
  )
  const detent = useRef<Detent>(restore?.detent ?? 'half')
  const summary = summarize(week.sessions)
  const km = totalKm(week.sessions)
  const kmByType = kmByTypeOf(week.sessions, typeOf)

  /** Pushes the session page (D-038), remembering the sheet to show again on the way back. */
  const openSession = (session: MockSession) => {
    mockupNavigation.sheet = { weekId: week.id, detent: detent.current }
    mockupNavigation.pushed = { sessionId: session.id, from: 'week' }
    // Before the transition: the page leaves, and WebKit must not see its overflow change mid-way.
    unlockPageScroll()
    navigateWithTransition(router, 'push', () =>
      navigate({ to: '/mockups/activities/$id', params: { id: session.id } }),
    )
  }
  const countdown = beforeRace(week.monday)
  const range = formatWeekRange(week.monday, addDays(week.monday, 6))

  return (
    <BottomSheet
      titleId={titleId}
      onDismissed={onDismissed}
      initialDetent={restore?.detent}
      instant={restore !== null}
      onDetentChange={(next) => {
        detent.current = next
      }}
      header={
        <>
          <h2 id={titleId} className="text-title font-semibold">
            {t.title(week.number)}
          </h2>
          <p className="figures text-body-s text-ink-2">
            {countdown === null ? range : `${range} · ${strings.weeks.beforeRace(countdown)}`}
          </p>
        </>
      }
      more={
        <>
          <GoalEditor goalKm={goalKm} onChange={onGoalChange} />
          {summary && (
            <section className="mt-8 border-t border-rule pt-5">
              <h3 className="text-body font-semibold">{t.byType}</h3>
              <ul className="mt-2 divide-y divide-rule">
                {SESSION_TYPES.filter((type) => kmByType[type]).map((type) => (
                  <li
                    key={type}
                    className="grid grid-cols-[minmax(0,1fr)_auto_3rem] items-baseline gap-3 py-2 text-body-s"
                  >
                    <TypeLabel type={type} />
                    <span className="figures">
                      {formatKm(kmByType[type] ?? 0)} {u.km}
                    </span>
                    <span className="figures text-right text-ink-2">
                      {formatPercent((kmByType[type] ?? 0) / km)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {summary && (
            <section className="mt-8 border-t border-rule pt-5">
              <h3 className="text-body font-semibold">{t.zones}</h3>
              <div className="mt-3">
                <ZoneBar shares={summary.zones} />
              </div>
              <p className="mt-2 text-label text-ink-2">{t.zonesNote}</p>
            </section>
          )}
        </>
      }
    >
      <Readout value={formatKm(km)} unit={`/ ${formatNumber(goalKm)} ${u.km}`} />
      <div className="mt-3">
        <WeekBar km={kmByType} goalKm={goalKm} scaleKm={Math.max(goalKm, km) * 1.1} />
      </div>

      {summary ? (
        // Time, pace and heart rate first: the figures a week is read by.
        <div className="mt-5 grid grid-cols-3 gap-x-4 gap-y-4">
          <Readout size="m" label={t.time} value={formatHoursMinutes(summary.seconds)} />
          <Readout
            size="m"
            label={t.avgPace}
            value={formatPace(summary.secondsPerKm)}
            unit={u.perKm}
          />
          <Readout size="m" label={t.avgHr} value={formatNumber(summary.avgHr)} unit={u.bpm} />
          <Readout size="m" label={t.climb} value={formatNumber(summary.climbM)} unit={u.meters} />
          <Readout
            size="m"
            label={t.efShare}
            value={formatNumber(summary.efShare * 100)}
            unit="%"
          />
        </div>
      ) : (
        <p className="mt-5 text-ink-2">{t.noSession}</p>
      )}

      {week.sessions.length > 0 && (
        <section className="mt-6">
          <h3 className="text-body font-semibold">{t.sessions}</h3>
          {/* Each row pushes the session page (D-038). */}
          <ul className="mt-1 divide-y divide-rule">
            {week.sessions.map((session) => (
              <li key={session.id}>
                <Link
                  to="/mockups/activities/$id"
                  params={{ id: session.id }}
                  onClick={(event) => {
                    if (!isPlainClick(event)) return
                    event.preventDefault()
                    openSession(session)
                  }}
                  className="-mx-2 flex items-center gap-3 rounded-md px-2 py-2 transition-colors duration-(--motion-fast) active:bg-raised"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3 text-body-s">
                      <TypeLabel type={typeOf(session)} />
                      <span className="figures whitespace-nowrap">
                        <span className="text-readout-m font-medium">{formatKm(session.km)}</span>
                        <span className="ml-1 text-label text-ink-2">{u.km}</span>
                      </span>
                    </div>
                    <p className="figures mt-0.5 text-label text-ink-2">
                      {[
                        formatWeekdayDay(session.date),
                        formatDuration(session.seconds),
                        `${formatPace(session.seconds / session.km)} ${u.perKm}`,
                        `${session.avgHr} ${u.bpm}`,
                      ].join(' · ')}
                    </p>
                  </div>
                  <ChevronIcon className="size-5 shrink-0 text-ink-3" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </BottomSheet>
  )
}

/** Goal of the week (D-022): a value of its own, or the default one. Edited in place. */
function GoalEditor({
  goalKm,
  onChange,
}: {
  goalKm: number
  onChange: (km: number | null) => void
}) {
  const t = strings.weeks.detail
  const [draft, setDraft] = useState(formatNumber(goalKm))
  const own = goalKm !== defaultGoalKm
  return (
    <section className="mt-8 border-t border-rule pt-5">
      <h3 className="text-body font-semibold">{t.goal}</h3>
      <div className="mt-3 max-w-40">
        <Field
          label={t.goalField}
          unit={strings.units.km}
          inputMode="decimal"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value)
            const km = Number(event.target.value.replace(',', '.'))
            if (Number.isFinite(km) && km > 0 && km <= 300) onChange(km)
          }}
          onBlur={() => setDraft(formatNumber(goalKm, goalKm % 1 === 0 ? 0 : 1))}
        />
      </div>
      <p className="mt-2 text-label text-ink-2">
        {own ? t.goalOwn(formatNumber(defaultGoalKm)) : t.goalDefault(formatNumber(defaultGoalKm))}
      </p>
      {own && (
        <Button
          variant="link"
          className="mt-2 text-body-s"
          onClick={() => {
            onChange(null)
            setDraft(formatNumber(defaultGoalKm))
          }}
        >
          {t.goalReset}
        </Button>
      )}
    </section>
  )
}
