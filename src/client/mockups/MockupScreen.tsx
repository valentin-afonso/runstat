import type { ReactNode } from 'react'
import { strings } from '#/client/strings'
import { type Tab, TabBar } from '#/client/ui/TabBar'

interface MockupScreenProps {
  /** Current tab; a pushed page (the session page, D-038) has no tab bar. */
  tab?: Tab
  /** Set while a sheet is open: the screen behind it is out of reach (focus, screen readers). */
  inert?: boolean
  children: ReactNode
}

/**
 * Frame of a mockup screen (D-060): phone-width column, content above a fixed tab bar, and a
 * discreet notice that the data is fictitious.
 */
export function MockupScreen({ tab, inert = false, children }: MockupScreenProps) {
  return (
    <div className="mx-auto max-w-md" inert={inert}>
      {/* The status bar is translucent (ui-ux.md §8): content scrolling under the clock is hidden. */}
      <div className="fixed inset-x-0 top-0 z-10 h-[env(safe-area-inset-top)] bg-bg" />
      <main className={`px-5 pt-2 ${tab ? 'pb-28' : 'pb-10'}`}>
        {children}
        <p className="mt-10 text-center text-label text-ink-3">{strings.mockups.notice}</p>
      </main>
      {tab && (
        <div className="fixed inset-x-0 bottom-0 z-10">
          <div className="mx-auto max-w-md">
            <TabBar current={tab} links={{ home: '/mockups/home', weeks: '/mockups/weeks' }} />
          </div>
        </div>
      )}
    </div>
  )
}
