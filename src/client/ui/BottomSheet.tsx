import {
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { strings } from '#/client/strings'
import { animateSpring, nearest, PROJECTION_S, rubberBand, VelocityTracker } from './gesture'
import { CloseIcon } from './icons'

export type Detent = 'half' | 'full'
type Position = Detent | 'closed'

/** Sheet kept below the screen edge, so that an upward overdrag never uncovers a gap. */
const OVERHANG_PX = 64
/** Upward overdrag past the full detent, at most. */
const OVERDRAG_PX = 40
/** The half detent stops below the `children` block, within these bounds of the full height: past 60 %,
 * it would come too close to the full detent for the two to feel different. */
const HALF_MIN = 0.4
const HALF_MAX = 0.6
const HALF_GAP_PX = 16
const DIM_OPACITY = 0.6
/** Below this, a move is still a tap. */
const SLOP_PX = 3

/** Page overflow saved while a sheet locks the page's scroll; `null` when unlocked. */
let lockedOverflow: string | null = null

function lockPageScroll() {
  if (lockedOverflow !== null) return
  lockedOverflow = document.documentElement.style.overflow
  document.documentElement.style.overflow = 'hidden'
}

/**
 * Gives the page its scroll back. The sheet does it when it goes; call it before leaving the page
 * from inside a sheet with a view transition: WebKit was seen to crash when the root's overflow
 * changes while the transition swaps the pages (Playwright WebKit, 2026-12-08).
 */
export function unlockPageScroll() {
  if (lockedOverflow === null) return
  document.documentElement.style.overflow = lockedOverflow
  lockedOverflow = null
}

interface BottomSheetProps {
  /** Id of the element that names the sheet (its title, inside `header`). */
  titleId: string
  /** Fixed part under the grabber: the whole of it drags the sheet. */
  header: ReactNode
  /** Content of the half detent, which stops right below it (up to 60 % of the height). */
  children: ReactNode
  /** Content revealed at full height. */
  more?: ReactNode
  /**
   * Called once the closing animation is over. The sheet's state lives in the URL (D-038): the
   * parent updates the URL, which unmounts the sheet. A URL change from elsewhere (back button,
   * iOS back swipe, D-063) unmounts it directly, without animation: iOS has already animated.
   */
  onDismissed: () => void
  /** Detent to open at; `half` unless the sheet is shown again as it was left. */
  initialDetent?: Detent
  /**
   * Shows the sheet in place, without the opening animation: when coming back to a page that had
   * it open, which iOS has already animated (D-063).
   */
  instant?: boolean
  /** Told when the sheet settles on a detent. */
  onDetentChange?: (detent: Detent) => void
}

/**
 * Home-made bottom sheet (D-038, D-044, D-063): half and full detents, dragged by the header at
 * any time and by the content when it cannot scroll further, released with momentum on a spring,
 * dismissed by dragging down, the close button, the backdrop or Escape.
 */
export function BottomSheet({
  titleId,
  header,
  children,
  more,
  onDismissed,
  initialDetent = 'half',
  instant = false,
  onDetentChange,
}: BottomSheetProps) {
  const t = strings.sheet
  const sheetRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const halfEndRef = useRef<HTMLDivElement>(null)
  const moreRef = useRef<HTMLDivElement>(null)
  const safeBottomRef = useRef<HTMLDivElement>(null)

  const [detent, setDetent] = useState<Detent>(initialDetent)
  const detentRef = useRef<Detent>(initialDetent)
  const opening = useRef({ detent: initialDetent, instant })
  /** Visible height at full detent, and translation of the half detent. */
  const geometry = useRef({ height: 0, halfY: 0 })
  const y = useRef(0)
  const stop = useRef<(() => void) | null>(null)
  const animating = useRef(false)
  const dragging = useRef(false)
  const closing = useRef(false)
  const dismissed = useRef(onDismissed)
  dismissed.current = onDismissed
  const detentChanged = useRef(onDetentChange)
  detentChanged.current = onDetentChange

  const yOf = useCallback((position: Position) => {
    const { height, halfY } = geometry.current
    return position === 'full' ? 0 : position === 'half' ? halfY : height
  }, [])

  const apply = useCallback((value: number) => {
    y.current = value
    const { height, halfY } = geometry.current
    if (sheetRef.current) sheetRef.current.style.transform = `translate3d(0, ${value}px, 0)`
    if (backdropRef.current) {
      const shown = height > halfY ? (height - value) / (height - halfY) : 1
      backdropRef.current.style.opacity = String(DIM_OPACITY * Math.min(1, Math.max(0, shown)))
    }
  }, [])

  const measure = useCallback(() => {
    const sheet = sheetRef.current
    const end = halfEndRef.current
    if (!sheet || !end) return
    const sheetTop = sheet.getBoundingClientRect().top
    const height = sheet.offsetHeight - OVERHANG_PX
    const scrolled = scrollerRef.current?.scrollTop ?? 0
    const content =
      end.getBoundingClientRect().bottom -
      sheetTop +
      scrolled +
      HALF_GAP_PX +
      (safeBottomRef.current?.offsetHeight ?? 0)
    const visible = Math.min(height * HALF_MAX, Math.max(height * HALF_MIN, content))
    geometry.current = { height, halfY: height - visible }
  }, [])

  const settle = useCallback(
    (position: Position, velocity = 0) => {
      stop.current?.()
      if (position === 'closed') closing.current = true
      else {
        detentRef.current = position
        setDetent(position)
        detentChanged.current?.(position)
        if (position === 'half') scrollerRef.current?.scrollTo({ top: 0 })
      }
      animating.current = true
      stop.current = animateSpring({
        from: y.current,
        to: yOf(position),
        velocity,
        onUpdate: apply,
        onComplete: () => {
          animating.current = false
          if (position === 'closed') dismissed.current()
          // The geometry may have changed during the move (fonts, rotation).
          else apply(yOf(position))
        },
      })
    },
    [apply, yOf],
  )

  const requestClose = useCallback(() => {
    if (!closing.current) settle('closed')
  }, [settle])

  const release = useCallback(
    (velocity: number) => {
      dragging.current = false
      const { height, halfY } = geometry.current
      const target = nearest(y.current + velocity * PROJECTION_S, {
        full: 0,
        half: halfY,
        closed: height,
      })
      settle(target, velocity)
    },
    [settle],
  )

  const dragTo = useCallback(
    (value: number) => apply(value < 0 ? -rubberBand(-value, OVERDRAG_PX) : value),
    [apply],
  )

  // Opening: measured while hidden below the screen, then sprung to its detent, or put there
  // before the first paint when the sheet is shown again as it was left.
  useLayoutEffect(() => {
    measure()
    const { detent: first, instant: inPlace } = opening.current
    if (inPlace) apply(yOf(first))
    else {
      apply(yOf('closed'))
      settle(first)
    }
    return () => stop.current?.()
  }, [measure, apply, yOf, settle])

  // Content and viewport changes (font loading, rotation, Safari's toolbar) move the detents.
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      measure()
      if (!animating.current && !dragging.current && !closing.current) {
        apply(yOf(detentRef.current))
      }
    })
    if (sheetRef.current) observer.observe(sheetRef.current)
    if (halfEndRef.current) observer.observe(halfEndRef.current)
    return () => observer.disconnect()
  }, [measure, apply, yOf])

  // Modal behaviour: page scroll locked, focus moved in and given back, Escape closes.
  useEffect(() => {
    lockPageScroll()
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    sheetRef.current?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') requestClose()
    }
    // Keyboard focus reaching the part hidden below the half detent opens the sheet in full.
    const onFocusIn = (event: FocusEvent) => {
      if (detentRef.current === 'half' && moreRef.current?.contains(event.target as Node)) {
        settle('full')
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('focusin', onFocusIn)
    return () => {
      unlockPageScroll()
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('focusin', onFocusIn)
      previous?.focus({ preventScroll: true })
    }
  }, [requestClose, settle])

  // Touch drags. Native listeners: React's touch handlers are passive and could not stop the
  // content from scrolling while the sheet follows the finger.
  useEffect(() => {
    const sheet = sheetRef.current
    const scroller = scrollerRef.current
    const backdrop = backdropRef.current
    if (!sheet || !scroller || !backdrop) return
    let gesture: {
      x: number
      y: number
      from: number
      inContent: boolean
      mode: 'drag' | 'ignore' | null
      tracker: VelocityTracker
    } | null = null

    const onStart = (event: TouchEvent) => {
      const touch = event.touches[0]
      gesture =
        event.touches.length === 1 && !closing.current
          ? {
              x: touch.clientX,
              y: touch.clientY,
              from: 0,
              inContent: scroller.contains(event.target as Node),
              mode: null,
              tracker: new VelocityTracker(),
            }
          : null
    }
    const onMove = (event: TouchEvent) => {
      if (!gesture) return
      const touch = event.touches[0]
      const dx = touch.clientX - gesture.x
      const dy = touch.clientY - gesture.y
      if (gesture.mode === null) {
        if (Math.abs(dx) < SLOP_PX && Math.abs(dy) < SLOP_PX) return
        // The content scrolls only at full height, and hands over to the sheet at its top.
        const sheetMoves =
          !gesture.inContent || detentRef.current !== 'full' || (scroller.scrollTop <= 0 && dy > 0)
        gesture.mode = Math.abs(dy) > Math.abs(dx) && sheetMoves ? 'drag' : 'ignore'
        if (gesture.mode === 'drag') {
          stop.current?.()
          animating.current = false
          dragging.current = true
          gesture.y = touch.clientY
          gesture.from = y.current
        }
      }
      if (gesture.mode !== 'drag') return
      event.preventDefault()
      dragTo(gesture.from + touch.clientY - gesture.y)
      gesture.tracker.add(event.timeStamp, touch.clientY)
    }
    const onEnd = () => {
      if (gesture?.mode === 'drag') release(gesture.tracker.velocity())
      gesture = null
    }
    const block = (event: TouchEvent) => event.preventDefault()

    sheet.addEventListener('touchstart', onStart, { passive: true })
    sheet.addEventListener('touchmove', onMove, { passive: false })
    sheet.addEventListener('touchend', onEnd)
    sheet.addEventListener('touchcancel', onEnd)
    backdrop.addEventListener('touchmove', block, { passive: false })
    return () => {
      sheet.removeEventListener('touchstart', onStart)
      sheet.removeEventListener('touchmove', onMove)
      sheet.removeEventListener('touchend', onEnd)
      sheet.removeEventListener('touchcancel', onEnd)
      backdrop.removeEventListener('touchmove', block)
    }
  }, [dragTo, release])

  // Mouse drags on the header (desktop and tests); touch goes through the listeners above.
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' || event.button !== 0 || closing.current) return
    const target = event.currentTarget
    const startY = event.clientY
    const from = y.current
    const tracker = new VelocityTracker()
    let moved = false
    const onMove = (move: PointerEvent) => {
      if (!moved && Math.abs(move.clientY - startY) < SLOP_PX) return
      if (!moved) {
        moved = true
        stop.current?.()
        animating.current = false
        dragging.current = true
        target.setPointerCapture(event.pointerId)
      }
      dragTo(from + move.clientY - startY)
      tracker.add(move.timeStamp, move.clientY)
    }
    const onUp = () => {
      target.removeEventListener('pointermove', onMove)
      target.removeEventListener('pointerup', onUp)
      target.removeEventListener('pointercancel', onUp)
      if (moved) release(tracker.velocity())
    }
    target.addEventListener('pointermove', onMove)
    target.addEventListener('pointerup', onUp)
    target.addEventListener('pointercancel', onUp)
  }

  return (
    <>
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="fixed inset-0 z-20 bg-bg opacity-0"
        onClick={requestClose}
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="fixed inset-x-0 z-30 mx-auto flex max-w-md flex-col rounded-t-[1.25rem] border-t border-rule bg-surface outline-none"
        style={{
          top: 'calc(env(safe-area-inset-top) + 0.75rem)',
          bottom: -OVERHANG_PX,
          transform: 'translate3d(0, 100vh, 0)',
        }}
      >
        <div className="shrink-0 cursor-grab touch-none select-none" onPointerDown={onPointerDown}>
          <button
            type="button"
            aria-label={detent === 'full' ? t.collapse : t.expand}
            aria-expanded={detent === 'full'}
            className="flex h-5 w-full items-center justify-center"
            onClick={() => settle(detentRef.current === 'full' ? 'half' : 'full')}
          >
            <span className="h-[5px] w-9 rounded-full bg-ink-3" />
          </button>
          <div className="flex items-start justify-between gap-3 px-5 pb-3">
            <div className="min-w-0">{header}</div>
            <button
              type="button"
              aria-label={t.close}
              className="-mt-1 -mr-2 rounded-full p-2 text-ink-2"
              onClick={requestClose}
            >
              <CloseIcon className="size-5" />
            </button>
          </div>
        </div>
        <div
          ref={scrollerRef}
          className="min-h-0 flex-1 overscroll-contain px-5"
          style={{
            overflowY: detent === 'full' ? 'auto' : 'hidden',
            paddingBottom: `calc(${OVERHANG_PX}px + env(safe-area-inset-bottom) + 1.5rem)`,
          }}
        >
          <div ref={halfEndRef}>{children}</div>
          {more && <div ref={moreRef}>{more}</div>}
        </div>
        <div
          ref={safeBottomRef}
          aria-hidden="true"
          className="pointer-events-none absolute h-[env(safe-area-inset-bottom)] w-0"
        />
      </div>
    </>
  )
}
