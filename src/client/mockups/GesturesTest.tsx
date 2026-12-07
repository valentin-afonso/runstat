import { Link } from '@tanstack/react-router'
import { type ReactNode, useEffect, useState } from 'react'
import { strings } from '#/client/strings'
import { ChevronIcon } from '#/client/ui/icons'
import { SegmentedControl } from '#/client/ui/SegmentedControl'

/** Device check for H-24: what iOS does natively before we code the gestures ourselves (D-038). */

type Overscroll = 'none' | 'auto'

const OVERSCROLL_OPTIONS = [
  { value: 'none', label: 'none' },
  { value: 'auto', label: 'auto' },
] as const

const FILL_LINES = Array.from({ length: 24 }, (_, i) => i + 1)

function isStandalone(): boolean {
  const legacy = (navigator as Navigator & { standalone?: boolean }).standalone
  return matchMedia('(display-mode: standalone)').matches || legacy === true
}

function BackLink({ to, children }: { to: '/mockups' | '/mockups/gestures'; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1 text-body-s text-accent underline underline-offset-3"
    >
      <ChevronIcon className="size-4 rotate-180" />
      {children}
    </Link>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 border-t border-rule pt-4">
      <h2 className="text-title font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function GesturesTest() {
  const t = strings.mockups.gesturesPage
  const [overscroll, setOverscroll] = useState<Overscroll>('none')

  // The app sets `overscroll-behavior: none` on the body (ui-ux.md §8); the toggle lets us compare.
  useEffect(() => {
    document.body.style.overscrollBehavior = overscroll === 'auto' ? 'auto' : ''
    document.documentElement.style.overscrollBehavior = overscroll === 'auto' ? 'auto' : ''
    return () => {
      document.body.style.overscrollBehavior = ''
      document.documentElement.style.overscrollBehavior = ''
    }
  }, [overscroll])

  return (
    <main className="mx-auto max-w-md px-5 pt-4 pb-16">
      <BackLink to="/mockups">{strings.mockups.title}</BackLink>
      <h1 className="mt-4 text-title-l font-semibold">{t.title}</h1>
      <p className="mt-2 text-ink-2">{t.intro}</p>

      <dl className="mt-5 divide-y divide-rule border-y border-rule text-body-s">
        <div className="flex justify-between py-2">
          <dt className="text-ink-2">{t.displayMode}</dt>
          <dd>{isStandalone() ? t.standalone : t.browser}</dd>
        </div>
        <div className="flex justify-between py-2">
          <dt className="text-ink-2">{t.historyLength}</dt>
          <dd className="figures">{history.length}</dd>
        </div>
      </dl>

      <Block title={t.swipeTitle}>
        <p className="mt-2">{t.swipeSteps}</p>
        <p className="mt-2 text-body-s text-ink-2">{t.swipeQuestions}</p>
        <Link
          to="/mockups/gestures/detail"
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-semibold text-bg"
        >
          {t.openDetail}
        </Link>
      </Block>

      <Block title={t.pullTitle}>
        <p className="mt-2">{t.pullSteps}</p>
        <p className="mt-2 text-body-s text-ink-2">{t.pullQuestions}</p>
        <div className="mt-4 max-w-56">
          <SegmentedControl
            label={t.overscroll}
            options={OVERSCROLL_OPTIONS}
            value={overscroll}
            onChange={setOverscroll}
          />
          <p className="figures mt-1 text-label text-ink-3">{t.overscroll}</p>
        </div>
      </Block>

      <Block title={t.reportTitle}>
        <p className="mt-2 text-body-s text-ink-2">{t.report}</p>
      </Block>

      <ol className="mt-8 space-y-3 text-body-s text-ink-3" aria-hidden="true">
        {FILL_LINES.map((n) => (
          <li key={n}>{t.fill(n)}</li>
        ))}
      </ol>
    </main>
  )
}

export function GesturesDetail() {
  const t = strings.mockups.gesturesPage
  return (
    <main className="mx-auto min-h-dvh max-w-md px-5 pt-4 pb-16">
      <BackLink to="/mockups/gestures">{t.back}</BackLink>
      <h1 className="mt-4 text-title-l font-semibold">{t.detailTitle}</h1>
      <p className="mt-2">{t.detailBody}</p>
    </main>
  )
}
