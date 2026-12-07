import { Button } from './Button'
import { AlertIcon, InfoIcon } from './icons'

interface BannerProps {
  tone?: 'info' | 'error'
  children: string
  action?: { label: string; onClick: () => void }
}

/**
 * In-app banner (D-040). No colour carries the meaning (red belongs to Fractionné, D-056): the
 * icon and the text do, and errors are announced as alerts.
 */
export function Banner({ tone = 'info', children, action }: BannerProps) {
  const Icon = tone === 'error' ? AlertIcon : InfoIcon
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className="flex items-center gap-3 border-y border-rule bg-surface px-4 py-3 text-body-s"
    >
      <Icon className="shrink-0" />
      <span className="min-w-0 flex-1">{children}</span>
      {action && (
        <Button variant="link" onClick={action.onClick} className="shrink-0 font-semibold">
          {action.label}
        </Button>
      )}
    </div>
  )
}
