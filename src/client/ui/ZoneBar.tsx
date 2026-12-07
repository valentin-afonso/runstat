import { formatPercent } from '#/client/format'

/** Below this share, a zone keeps its segment but not its label. */
const LABEL_MIN_SHARE = 0.1

/** Time in each HR zone, Z1 to Z5, coloured with the intensity scale (D-055). */
export function ZoneBar({ shares }: { shares: readonly number[] }) {
  const zones = shares.map((share, index) => ({ zone: `Z${index + 1}`, share, index }))
  const label = zones.map((z) => `${z.zone} ${formatPercent(z.share)}`).join(', ')
  return (
    <div>
      <div role="img" aria-label={label} className="flex h-7 gap-0.5">
        {zones.map((z) => (
          <span
            key={z.zone}
            className="h-full"
            style={{ width: `${z.share * 100}%`, background: `var(--color-zone-${z.index + 1})` }}
          />
        ))}
      </div>
      <div aria-hidden="true" className="mt-1 flex gap-0.5 text-label text-ink-2">
        {zones.map((z) => (
          <span
            key={z.zone}
            className="figures overflow-hidden whitespace-nowrap"
            style={{ width: `${z.share * 100}%` }}
          >
            {z.share >= LABEL_MIN_SHARE ? `${z.zone} ${formatPercent(z.share)}` : ''}
          </span>
        ))}
      </div>
    </div>
  )
}
