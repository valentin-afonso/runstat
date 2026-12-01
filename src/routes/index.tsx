import { createFileRoute } from '@tanstack/react-router'
import { strings } from '#/client/strings'

export const Route = createFileRoute('/')({ component: Home })

/** Placeholder until the screens are designed and validated in M1 (D-036). */
function Home() {
  const t = strings.home
  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <h1 className="text-4xl font-semibold tracking-tight">{t.title}</h1>
      <p className="mt-2 text-sm text-neutral-400">{t.milestone}</p>
      <p className="mt-6 text-neutral-300">{t.body}</p>
    </main>
  )
}
