import { strings } from '#/client/strings'

export type Confidence = 'low' | 'medium' | 'high'

const LEVEL: Record<Confidence, number> = { low: 1, medium: 2, high: 3 }

/** Confidence index of a computed value (D-030), drawn as three rising bars, like a signal meter. */
export function ConfidenceMeter({ level }: { level: Confidence }) {
  return (
    <span
      role="img"
      aria-label={strings.dashboard.confidence[level]}
      className="inline-flex items-end gap-0.5"
    >
      {[1, 2, 3].map((step) => (
        <span
          key={step}
          className={`w-1 rounded-[1px] ${step <= LEVEL[level] ? 'bg-ink-2' : 'bg-track'}`}
          style={{ height: 3 + step * 3 }}
        />
      ))}
    </span>
  )
}
