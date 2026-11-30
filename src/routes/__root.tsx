import { ClientOnly, createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import { type ReactNode, useEffect, useState } from 'react'
import { type ApplyUpdate, registerServiceWorker } from '#/client/pwa'
import { strings } from '#/client/strings'
import appCss from '#/styles.css?url'

export const Route = createRootRoute({
  // The only server-rendered route: it produces the SPA shell (see defaultSsr in src/router.tsx).
  ssr: true,
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      // viewport-fit=cover + black-translucent status bar: content runs under the notch (ui-ux.md §8).
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { name: 'theme-color', content: '#000000' },
      { name: 'color-scheme', content: 'dark' },
      { name: 'description', content: strings.app.description },
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
      { name: 'apple-mobile-web-app-title', content: strings.app.name },
      { title: strings.app.name },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'icon', href: '/icons/icon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' },
    ],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  const [applyUpdate, setApplyUpdate] = useState<ApplyUpdate | null>(null)

  useEffect(() => {
    registerServiceWorker((apply) => setApplyUpdate(() => apply))
  }, [])

  return (
    <>
      {/* Pages are client-only (D-024). Rendering the outlet after hydration makes the first client
          render identical to the shell, whatever the URL: otherwise a deep link races the route
          chunk against hydration and WebKit reports a hydration mismatch (H-12 finding). */}
      <ClientOnly>
        <Outlet />
      </ClientOnly>
      {applyUpdate && (
        <div
          role="status"
          className="fixed inset-x-0 bottom-0 flex items-center justify-between gap-4 border-t border-neutral-800 bg-black px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <span>{strings.update.available}</span>
          <button type="button" className="font-semibold underline" onClick={applyUpdate}>
            {strings.update.reload}
          </button>
        </div>
      )}
    </>
  )
}
