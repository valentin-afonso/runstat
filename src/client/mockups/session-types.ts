import { useCallback, useSyncExternalStore } from 'react'
import type { SessionType } from '#/domain/session-type'
import { type MockSession, weeksFixture } from './fixtures'

/**
 * Type corrections of the mockups (D-013: the manual correction always wins), kept in memory so
 * that a change made on a session page shows in the week sheet and on the home screen. Starts from
 * the corrections of the fixtures; a reload forgets the rest.
 */
let corrections: Readonly<Record<string, SessionType>> = Object.fromEntries(
  weeksFixture.weeks.flatMap((week) =>
    week.sessions.flatMap((s) => (s.type === s.autoType ? [] : [[s.id, s.type] as const])),
  ),
)
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const snapshot = () => corrections

/** Sets the type of a session; choosing its automatic type drops the correction. */
export function setSessionType(session: MockSession, type: SessionType) {
  const { [session.id]: _, ...rest } = corrections
  corrections = type === session.autoType ? rest : { ...rest, [session.id]: type }
  for (const listener of listeners) listener()
}

/** Current type of each session, and whether it is a correction. */
export function useSessionTypes() {
  const current = useSyncExternalStore(subscribe, snapshot, snapshot)
  const typeOf = useCallback(
    (session: MockSession): SessionType => current[session.id] ?? session.autoType,
    [current],
  )
  const isCorrected = useCallback((session: MockSession) => session.id in current, [current])
  return { typeOf, isCorrected }
}
