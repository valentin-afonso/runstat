import { createFileRoute, Link } from '@tanstack/react-router'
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
      <h2 className="mt-10 text-xs font-medium tracking-widest text-neutral-500 uppercase">
        {t.spikesTitle}
      </h2>
      <ul className="mt-3 border-t border-neutral-800">
        <li className="border-b border-neutral-800">
          <Link to="/spike/platform" className="block py-3">
            {t.platformLink}
          </Link>
        </li>
      </ul>
    </main>
  )
}
