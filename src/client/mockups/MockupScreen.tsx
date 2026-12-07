import type { ReactNode } from 'react'
import { strings } from '#/client/strings'
import { type Tab, TabBar } from '#/client/ui/TabBar'

/**
 * Frame of a mockup screen (D-060): phone-width column, content above a fixed tab bar, and a
 * discreet notice that the data is fictitious.
 */
export function MockupScreen({ tab, children }: { tab: Tab; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-md">
      <main className="px-5 pt-2 pb-28">
        {children}
        <p className="mt-10 text-center text-label text-ink-3">{strings.mockups.notice}</p>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-10">
        <div className="mx-auto max-w-md">
          <TabBar current={tab} links={{ home: '/mockups/home' }} />
        </div>
      </div>
    </div>
  )
}
