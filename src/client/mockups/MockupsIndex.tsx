import { Link } from '@tanstack/react-router'
import { strings } from '#/client/strings'
import { ChevronIcon } from '#/client/ui/icons'

const rowClass = 'flex min-h-12 items-center justify-between gap-3 py-2'

/** List of the M1 mockups (D-060); screens not built yet are listed as pending. */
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
        <span className={`${rowClass} text-ink-3`}>
          {t.activity}
          <span className="text-label">{t.pending}</span>
        </span>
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
