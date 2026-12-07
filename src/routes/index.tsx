import { createFileRoute, Link } from '@tanstack/react-router'
import { strings } from '#/client/strings'

export const Route = createFileRoute('/')({ component: Home })

/** Placeholder until the screens are designed and validated in M1 (D-036). */
function Home() {
  const t = strings.home
  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <h1 className="text-title-l font-semibold">{t.title}</h1>
      <p className="mt-2 text-body-s text-ink-2">{t.milestone}</p>
      <p className="mt-6">{t.body}</p>
      <Link to="/design" className="mt-6 inline-block text-accent underline underline-offset-3">
        {t.designLink}
      </Link>
    </main>
  )
}
