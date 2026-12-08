import type { ReactNode, SVGProps } from 'react'

/**
 * Custom icons (D-044), 24 × 24, drawn with the current text colour. `active` fills the closed
 * shapes and thickens the stroke: the accent is never the only cue (D-056).
 */
interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  active?: boolean
}

function Icon({ active = false, children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.1 : 1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

const fill = (active: boolean) => (active ? { fill: 'currentColor', fillOpacity: 0.25 } : {})

/** Accueil: a dial with its needle. */
export function DialIcon({ active = false, ...props }: IconProps) {
  return (
    <Icon active={active} {...props}>
      <path d="M3.5 17a8.5 8.5 0 1 1 17 0z" {...fill(active)} />
      <path d="M12 17l4-5.5" />
    </Icon>
  )
}

/** Semaines: three week bars of different lengths. */
export function WeeksIcon({ active = false, ...props }: IconProps) {
  return (
    <Icon active={active} {...props}>
      <rect x="3.5" y="5" width="13" height="3" rx="1" {...fill(active)} />
      <rect x="3.5" y="10.5" width="17" height="3" rx="1" {...fill(active)} />
      <rect x="3.5" y="16" width="9" height="3" rx="1" {...fill(active)} />
    </Icon>
  )
}

/** Stats: a trend line over a baseline. */
export function TrendIcon({ active = false, ...props }: IconProps) {
  return (
    <Icon active={active} {...props}>
      <path d="M3.5 20.5h17" />
      <path d="M4 16l4.5-5 4 3 7-8" />
      <circle cx="19.5" cy="6" r="1.6" {...fill(active)} />
    </Icon>
  )
}

/** Records & courses: a podium. */
export function PodiumIcon({ active = false, ...props }: IconProps) {
  return (
    <Icon active={active} {...props}>
      <path d="M9 20.5V7h6v13.5zM3.5 20.5V12H9M15 15h5.5v5.5H3.5" {...fill(active)} />
    </Icon>
  )
}

export function SettingsIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8" />
    </Icon>
  )
}

export function InfoIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.6v.1" />
    </Icon>
  )
}

export function AlertIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3.5l9 16H3z" />
      <path d="M12 10v4.5M12 17.2v.1" />
    </Icon>
  )
}

export function ChevronIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M9.5 6l6 6-6 6" />
    </Icon>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
    </Icon>
  )
}

/** Trend arrows: Barlow has no ↑ ↓ glyphs (D-054). */
export function ArrowUpIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 19V5M6.5 10.5L12 5l5.5 5.5" />
    </Icon>
  )
}

export function ArrowDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 5v14M6.5 13.5L12 19l5.5-5.5" />
    </Icon>
  )
}
