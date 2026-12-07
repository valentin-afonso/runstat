import { Link } from '@tanstack/react-router'
import { strings } from '#/client/strings'
import { ChevronIcon } from '#/client/ui/icons'
import { ColorSection } from './ColorSection'
import { ComponentsSection } from './ComponentsSection'
import { FormatsSection, MotionSection, NextSection } from './MotionSection'
import { TypographySection } from './TypographySection'

/**
 * Living reference of the "measuring instrument" identity (D-036, D-057): every section is built
 * from the real tokens and components, and states what is validated and what is only proposed.
 */
export function DesignSystemPage() {
  const t = strings.design
  return (
    <main className="mx-auto max-w-3xl px-5 pt-4 pb-16">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-body-s text-accent underline underline-offset-3"
      >
        <ChevronIcon className="size-4 rotate-180" />
        {t.back}
      </Link>
      <h1 className="mt-4 text-title-l font-semibold">{t.title}</h1>
      <p className="mt-2 mb-8 max-w-prose text-ink-2">{t.intro}</p>
      <TypographySection />
      <ColorSection />
      <ComponentsSection />
      <MotionSection />
      <FormatsSection />
      <NextSection />
    </main>
  )
}
