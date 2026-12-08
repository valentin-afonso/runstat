import { useId } from 'react'
import { strings } from '#/client/strings'
import { SESSION_TYPES, type SessionType } from '#/domain/session-type'
import { typeColor } from './SessionType'

interface TypePickerProps {
  label: string
  value: SessionType
  onChange: (type: SessionType) => void
}

/**
 * The seven types, all in view, so that a correction takes one tap (D-013). Native radio buttons
 * (keyboard and screen readers for free, as the segmented control). The chosen type is a filled
 * chip, the others an outline with their dot: the shape changes, not only the colour (D-056). The
 * dot stays, in black, on the chosen chip: every chip keeps its width and nothing moves on a tap.
 */
export function TypePicker({ label, value, onChange }: TypePickerProps) {
  const name = useId()
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {SESSION_TYPES.map((type) => {
        const checked = type === value
        return (
          <label
            key={type}
            className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-label font-semibold transition-colors duration-(--motion-fast) has-focus-visible:outline-2 has-focus-visible:outline-accent has-focus-visible:outline-offset-2 ${
              checked ? 'border-transparent text-bg' : 'border-rule text-ink-2 active:bg-raised'
            }`}
            style={checked ? { background: typeColor(type) } : undefined}
          >
            <input
              type="radio"
              name={name}
              value={type}
              checked={checked}
              onChange={() => onChange(type)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full"
              style={{ background: checked ? 'var(--color-bg)' : typeColor(type) }}
            />
            {strings.sessionTypes[type]}
          </label>
        )
      })}
    </div>
  )
}
