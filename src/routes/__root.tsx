import textFont from '@fontsource/barlow/files/barlow-latin-400-normal.woff2?url'
import figuresFont from '@fontsource/barlow-semi-condensed/files/barlow-semi-condensed-latin-500-normal.woff2?url'
import { ClientOnly, createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import { type ReactNode, useEffect, useState } from 'react'
import { type ApplyUpdate, registerServiceWorker } from '#/client/pwa'
import { strings } from '#/client/strings'
import { Banner } from '#/client/ui/Banner'
import appCss from '#/styles.css?url'

/** The two faces of the first screen, fetched with the stylesheet rather than after it (D-054). */
const fontPreload = (href: string) =>
  ({ rel: 'preload', href, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' }) as const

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
      fontPreload(textFont),
      fontPreload(figuresFont),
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
        <div className="fixed inset-x-0 bottom-0 bg-surface pb-[env(safe-area-inset-bottom)]">
          <Banner action={{ label: strings.update.reload, onClick: applyUpdate }}>
            {strings.update.available}
          </Banner>
        </div>
      )}
    </>
  )
}
