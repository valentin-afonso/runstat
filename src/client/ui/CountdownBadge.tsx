import { strings } from '#/client/strings'

/** Days left before a target race (D-022, D-032): accent text inside an accent outline (D-056). */
export function CountdownBadge({ days }: { days: number }) {
  return (
    <span className="figures inline-block rounded-md border-[1.5px] border-accent px-2 py-px text-readout-m font-semibold text-accent">
      {strings.dashboard.countdown(days)}
    </span>
  )
}
