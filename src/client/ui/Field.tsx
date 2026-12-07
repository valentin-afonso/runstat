import type { InputHTMLAttributes } from 'react'

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> {
  label: string
  unit?: string
}

/** Numeric input on a single rule; focus thickens the rule and turns it to the accent. */
export function Field({ label, unit, ...input }: FieldProps) {
  return (
    <label className="block">
      <span className="text-label text-ink-2">{label}</span>
      <span className="mt-1 flex items-baseline gap-2 border-b border-rule pb-px focus-within:border-b-2 focus-within:border-accent focus-within:pb-0">
        <input
          className="figures w-full min-w-0 bg-transparent py-1.5 text-readout-m text-ink outline-none"
          {...input}
        />
        {unit && <span className="text-body-s text-ink-2">{unit}</span>}
      </span>
    </label>
  )
}
