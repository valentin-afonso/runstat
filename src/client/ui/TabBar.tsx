import { strings } from '#/client/strings'
import { DialIcon, PodiumIcon, TrendIcon, WeeksIcon } from './icons'

export type Tab = 'home' | 'weeks' | 'stats' | 'records'

const TABS = [
  { id: 'home', Icon: DialIcon },
  { id: 'weeks', Icon: WeeksIcon },
  { id: 'stats', Icon: TrendIcon },
  { id: 'records', Icon: PodiumIcon },
] as const

/**
 * Bottom tab bar (D-037). The current tab is in the accent, with a filled icon and a heavier label.
 * Visual only for now: the items become router links with the screens (M4).
 */
export function TabBar({ current }: { current: Tab }) {
  return (
    <nav
      aria-label={strings.tabs.label}
      className="grid grid-cols-4 border-t border-rule bg-bg pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      {TABS.map(({ id, Icon }) => {
        const active = id === current
        return (
          <span
            key={id}
            aria-current={active ? 'page' : undefined}
            className={`flex flex-col items-center gap-0.5 text-caption ${
              active ? 'font-semibold text-accent' : 'text-ink-3'
            }`}
          >
            <Icon active={active} />
            {strings.tabs[id]}
          </span>
        )
      })}
    </nav>
  )
}
