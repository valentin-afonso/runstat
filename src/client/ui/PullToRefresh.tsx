import { useEffect, useRef, useState } from 'react'
import { isStandalone } from '#/client/pwa'
import { strings } from '#/client/strings'

/** Pull distance (after damping) that arms the refresh. */
const THRESHOLD_PX = 64
/** The finger moves this much more than the indicator, as with iOS's own bounce. */
const DAMPING = 0.5
const DONE_MS = 900

type Phase = 'idle' | 'pulling' | 'armed' | 'running' | 'done'

interface PullToRefreshProps {
  onRefresh: () => Promise<void>
  /** Off while a sheet is open. */
  enabled?: boolean
}

/**
 * Pull-to-refresh of the installed app (D-019, D-063). In Safari, iOS reloads the page itself and
 * the app syncs on opening, so this stays off there. It rides on the native bounce without
 * blocking it: passive listeners only, the page keeps its own movement.
 */
export function PullToRefresh({ onRefresh, enabled = true }: PullToRefreshProps) {
  const t = strings.sync
  const [phase, setPhase] = useState<Phase>('idle')
  const indicatorRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<SVGCircleElement>(null)
  const refresh = useRef(onRefresh)
  refresh.current = onRefresh
  const busy = phase === 'running' || phase === 'done'

  useEffect(() => {
    if (!enabled || busy || !isStandalone()) return
    let startY: number | null = null
    let pull = 0

    const show = (distance: number) => {
      const indicator = indicatorRef.current
      if (indicator) {
        indicator.style.opacity = String(Math.min(1, distance / THRESHOLD_PX))
        indicator.style.transform = `translate3d(-50%, ${Math.min(distance, THRESHOLD_PX * 1.4) - 24}px, 0)`
      }
      ringRef.current?.style.setProperty(
        'stroke-dashoffset',
        String(1 - Math.min(1, distance / THRESHOLD_PX)),
      )
    }
    const onStart = (event: TouchEvent) => {
      startY = window.scrollY <= 0 && event.touches.length === 1 ? event.touches[0].clientY : null
      pull = 0
    }
    const onMove = (event: TouchEvent) => {
      if (startY === null) return
      pull = Math.max(0, event.touches[0].clientY - startY) * DAMPING
      show(pull)
      setPhase(pull >= THRESHOLD_PX ? 'armed' : pull > 0 ? 'pulling' : 'idle')
    }
    const onEnd = () => {
      if (startY === null) return
      startY = null
      if (pull >= THRESHOLD_PX) {
        setPhase('running')
        refresh
          .current()
          .then(() => setPhase('done'))
          .catch(() => setPhase('idle'))
      } else {
        show(0)
        setPhase('idle')
      }
    }
    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('touchend', onEnd)
    window.addEventListener('touchcancel', onEnd)
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onEnd)
    }
  }, [enabled, busy])

  // Running and done: the indicator stays put, then leaves.
  useEffect(() => {
    const indicator = indicatorRef.current
    if (!indicator) return
    if (busy) {
      ringRef.current?.style.setProperty('stroke-dashoffset', '0')
      indicator.style.opacity = '1'
      indicator.style.transform = `translate3d(-50%, ${THRESHOLD_PX / 2}px, 0)`
    }
    if (phase !== 'done') return
    const timer = setTimeout(() => {
      indicator.style.opacity = '0'
      indicator.style.transform = 'translate3d(-50%, -24px, 0)'
      setPhase('idle')
    }, DONE_MS)
    return () => clearTimeout(timer)
  }, [phase, busy])

  const label =
    phase === 'running'
      ? t.running
      : phase === 'done'
        ? t.done
        : phase === 'armed'
          ? t.release
          : t.pull

  return (
    <div
      ref={indicatorRef}
      role="status"
      className="pointer-events-none fixed left-1/2 z-20 flex items-center gap-2 rounded-full bg-raised py-1.5 pr-3.5 pl-2 text-label text-ink-2 opacity-0 transition-[opacity] duration-(--motion-fast)"
      style={{
        top: 'env(safe-area-inset-top)',
        transform: 'translate3d(-50%, -24px, 0)',
      }}
    >
      <svg
        viewBox="0 0 20 20"
        className={`size-5 ${phase === 'running' ? 'motion-safe:animate-spin' : ''}`}
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="7.5" fill="none" stroke="var(--color-track)" strokeWidth="2" />
        <circle
          ref={ringRef}
          cx="10"
          cy="10"
          r="7.5"
          fill="none"
          stroke="var(--color-ink-2)"
          strokeWidth="2"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={phase === 'running' ? '0.3 0.7' : '1 1'}
          // Driven by the pull, written directly to the element (see `show`).
          style={{ strokeDashoffset: 1 }}
          transform="rotate(-90 10 10)"
        />
      </svg>
      {phase !== 'idle' && <span>{label}</span>}
    </div>
  )
}
