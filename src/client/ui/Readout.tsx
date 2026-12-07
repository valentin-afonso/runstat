import type { ReactNode } from 'react'

/** A measured value, the instrument's basic element: figures face, tabular digits, dimmed unit. */
interface ReadoutProps {
  value: string
  unit?: string
  label?: string
  /** Secondary line under the value: date, source, trend. */
  caption?: ReactNode
  size?: 'xl' | 'l' | 'm'
}

const VALUE_CLASS = {
  xl: 'text-readout-xl',
  l: 'text-readout-l',
  m: 'text-readout-m',
} as const

const UNIT_CLASS = {
  xl: 'text-title ml-2',
  l: 'text-body-s ml-1',
  m: 'text-label ml-1',
} as const

export function Readout({ value, unit, label, caption, size = 'l' }: ReadoutProps) {
  return (
    <div className="min-w-0">
      {label && <span className="block text-label text-ink-2">{label}</span>}
      <span className="figures whitespace-nowrap">
        <span className={`${VALUE_CLASS[size]} font-medium`}>{value}</span>
        {unit && <span className={`${UNIT_CLASS[size]} text-ink-2`}>{unit}</span>}
      </span>
      {caption && <span className="mt-0.5 block text-label text-ink-2">{caption}</span>}
    </div>
  )
}
