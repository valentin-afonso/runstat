import type { ReactNode } from 'react'
import { strings } from '#/client/strings'

export interface Status {
  kind: 'validated' | 'proposed'
  /** What the status covers, and the decisions for a validated part. */
  detail: string
}

/** Validated parts get a solid outline, proposed ones a dashed outline: the shape carries it. */
function StatusBadge({ kind, detail }: Status) {
  const t = strings.design
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-label whitespace-nowrap ${
        kind === 'validated' ? 'border-ink-2 text-ink' : 'border-dashed border-ink-3 text-ink-2'
      }`}
    >
      {kind === 'validated' ? t.validated : t.proposed} · {detail}
    </span>
  )
}

export function Section({
  id,
  title,
  status,
  children,
}: {
  id: string
  title: string
  status: readonly Status[]
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id} className="border-t border-rule py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h2 id={id} className="text-title font-semibold">
          {title}
        </h2>
        <div className="flex flex-wrap gap-2">
          {status.map((s) => (
            <StatusBadge key={s.detail} {...s} />
          ))}
        </div>
      </div>
      {children}
    </section>
  )
}

export function SubTitle({ children }: { children: ReactNode }) {
  return <h3 className="mt-7 mb-3 text-body font-semibold">{children}</h3>
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="mt-2 max-w-prose text-body-s text-ink-2">{children}</p>
}
