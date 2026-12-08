import { Link } from '@tanstack/react-router'
import { strings } from '#/client/strings'
import { ChevronIcon } from '#/client/ui/icons'
import { homeFixture } from './fixtures'

const rowClass = 'flex min-h-12 items-center justify-between gap-3 py-2'

/** The session page shown from this list: the last session of the current week. */
const SESSION_ID = homeFixture.week.sessions[homeFixture.week.sessions.length - 1].id

/** List of the M1 mockups (D-060). */
export function MockupsIndex() {
  const t = strings.mockups
  return (
    <main className="mx-auto max-w-md px-5 pt-4 pb-16">
      <h1 className="text-title-l font-semibold">{t.title}</h1>
      <p className="mt-2 text-ink-2">{t.intro}</p>
      <nav className="mt-6 divide-y divide-rule border-y border-rule">
        <Link to="/mockups/home" className={rowClass}>
          {t.home}
          <ChevronIcon className="size-5 text-ink-3" />
        </Link>
        <Link to="/mockups/weeks" className={rowClass}>
          {t.weeks}
          <ChevronIcon className="size-5 text-ink-3" />
        </Link>
        <Link to="/mockups/activities/$id" params={{ id: SESSION_ID }} className={rowClass}>
          {t.activity}
          <ChevronIcon className="size-5 text-ink-3" />
        </Link>
        <Link to="/mockups/gestures" className={rowClass}>
          {t.gestures}
          <ChevronIcon className="size-5 text-ink-3" />
        </Link>
        <Link to="/design" className={rowClass}>
          {t.design}
          <ChevronIcon className="size-5 text-ink-3" />
        </Link>
      </nav>
    </main>
  )
}
