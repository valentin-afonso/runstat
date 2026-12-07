import { Link, type LinkProps } from '@tanstack/react-router'
import { strings } from '#/client/strings'
import { DialIcon, PodiumIcon, TrendIcon, WeeksIcon } from './icons'

export type Tab = 'home' | 'weeks' | 'stats' | 'records'

const TABS = [
  { id: 'home', Icon: DialIcon },
  { id: 'weeks', Icon: WeeksIcon },
  { id: 'stats', Icon: TrendIcon },
  { id: 'records', Icon: PodiumIcon },
] as const

interface TabBarProps {
  current: Tab
  /** Destination of each tab; a tab without one is drawn but not interactive (screen not built). */
  links?: Partial<Record<Tab, LinkProps['to']>>
}

/**
 * Bottom tab bar (D-037). The current tab is in the accent, with a filled icon and a heavier label
 * (D-056).
 */
export function TabBar({ current, links = {} }: TabBarProps) {
  return (
    <nav
      aria-label={strings.tabs.label}
      className="grid grid-cols-4 border-t border-rule bg-bg pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      {TABS.map(({ id, Icon }) => {
        const active = id === current
        const className = `flex flex-col items-center gap-0.5 text-caption ${
          active ? 'font-semibold text-accent' : 'text-ink-3'
        }`
        const content = (
          <>
            <Icon active={active} />
            {strings.tabs[id]}
          </>
        )
        const to = links[id]
        return to ? (
          <Link key={id} to={to} aria-current={active ? 'page' : undefined} className={className}>
            {content}
          </Link>
        ) : (
          <span key={id} aria-current={active ? 'page' : undefined} className={className}>
            {content}
          </span>
        )
      })}
    </nav>
  )
}
