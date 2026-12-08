import { type ReactNode, type PointerEvent as ReactPointerEvent, useMemo, useRef } from 'react'
import { formatNumber } from '#/client/format'

/** One measure along the distance: its own strip and its own scale (never a second y-axis). */
export interface ProfileStrip {
  id: string
  label: string
  values: readonly number[]
  format: (value: number) => string
  unit: string
  /** Shown when no point is read: an average or a total. */
  summary: ReactNode
  /** Accessible description of the strip, such as its range. */
  description: string
  /** Tick spacing; the scale runs between whole ticks around the values. */
  tick: number
  /** Lower values on top, as for a pace: faster is higher. */
  inverted?: boolean
  /** A 10 % wash under the line, for the terrain. */
  area?: boolean
}

interface ProfileChartProps {
  /** Distance at the end of each sample, in km. */
  km: readonly number[]
  strips: readonly ProfileStrip[]
  /** Index of the sample being read, shared with the route. */
  cursor: number | null
  onCursor: (index: number | null) => void
  /** Line above the strips: what the cursor reads, or how to read. */
  caption: ReactNode
}

const VIEW_W = 1000
const VIEW_H = 100
const TICKS_GUTTER = 'grid grid-cols-[minmax(0,1fr)_2.5rem] gap-2'

function scaleOf(strip: ProfileStrip) {
  const low = Math.floor(Math.min(...strip.values) / strip.tick) * strip.tick
  const high = Math.ceil(Math.max(...strip.values) / strip.tick) * strip.tick
  const span = high - low || strip.tick
  // Share of the height from the top.
  const y = (value: number) => (strip.inverted ? (value - low) / span : (high - value) / span)
  return { low, high, y }
}

/** Distance ticks: every 5 km past 12 km, every 2 km past 5 km, else every kilometre. */
function distanceTicks(total: number) {
  const step = total > 12 ? 5 : total > 5 ? 2 : 1
  return Array.from({ length: Math.floor(total / step) + 1 }, (_, i) => i * step)
}

/**
 * Pace, heart rate and altitude along the distance (ui-ux.md §6: home-made SVG charts), as small
 * multiples sharing the distance axis. A finger dragged across, or the mouse, reads every strip at
 * the same point; vertical moves still scroll the page (`touch-action: pan-y`). The laps table is
 * the table view of the same data.
 */
export function ProfileChart({ km, strips, cursor, onCursor, caption }: ProfileChartProps) {
  const total = km[km.length - 1] ?? 0
  const step = km[0] ?? 1
  const overlayRef = useRef<HTMLDivElement>(null)
  const x = (index: number) => (km[index] - step / 2) / total

  const drawn = useMemo(
    () =>
      strips.map((strip) => {
        const scale = scaleOf(strip)
        const points = strip.values.map(
          (value, i) => `${((km[i] - step / 2) / total) * VIEW_W},${scale.y(value) * VIEW_H}`,
        )
        const line = `M${points.join('L')}`
        const area = strip.area ? `${line}L${VIEW_W},${VIEW_H}L0,${VIEW_H}Z` : null
        return { strip, scale, line, area }
      }),
    [strips, km, step, total],
  )

  const read = (event: ReactPointerEvent<HTMLDivElement>) => {
    const box = overlayRef.current?.getBoundingClientRect()
    if (!box || box.width === 0) return
    const at = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)) * total
    onCursor(Math.min(km.length - 1, Math.max(0, Math.ceil(at / step) - 1)))
  }

  return (
    <div>
      <p aria-live="off" className="figures min-h-5 text-label text-ink-2">
        {caption}
      </p>
      <div className="relative">
        {drawn.map(({ strip, scale, line, area }) => {
          const value = cursor === null ? null : strip.values[cursor]
          return (
            <div key={strip.id} className="mt-3">
              <div className={`${TICKS_GUTTER} items-baseline`}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-label text-ink-2">{strip.label}</span>
                  <span className="figures text-body-s whitespace-nowrap">
                    {value === null ? (
                      strip.summary
                    ) : (
                      <>
                        <span className="font-medium">{strip.format(value)}</span>
                        <span className="ml-1 text-label text-ink-2">{strip.unit}</span>
                      </>
                    )}
                  </span>
                </div>
              </div>
              <div className={`${TICKS_GUTTER} mt-1`}>
                <div className="relative h-16 border-y border-rule">
                  <svg
                    role="img"
                    aria-label={strip.description}
                    viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
                    preserveAspectRatio="none"
                    className="absolute inset-0 size-full overflow-visible"
                  >
                    {area && <path d={area} fill="var(--color-ink)" fillOpacity={0.1} />}
                    <path
                      d={line}
                      fill="none"
                      stroke="var(--color-ink)"
                      strokeWidth={2}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                  {cursor !== null && value !== null && (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 w-px -translate-x-1/2 bg-accent"
                        style={{ left: `${x(cursor) * 100}%` }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute size-2.5 -translate-1/2 rounded-full bg-accent ring-2 ring-bg"
                        style={{ left: `${x(cursor) * 100}%`, top: `${scale.y(value) * 100}%` }}
                      />
                    </>
                  )}
                </div>
                <div
                  aria-hidden="true"
                  className="figures flex flex-col justify-between text-caption text-ink-3"
                >
                  <span className="-mt-1.5">
                    {strip.format(strip.inverted ? scale.low : scale.high)}
                  </span>
                  <span className="-mb-1.5">
                    {strip.format(strip.inverted ? scale.high : scale.low)}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
        <div aria-hidden="true" className={`${TICKS_GUTTER} mt-1`}>
          <div className="figures relative h-4 text-caption text-ink-3">
            {distanceTicks(total).map((tick) => {
              const at = tick / total
              const anchor = at === 0 ? '' : at > 0.94 ? '-translate-x-full' : '-translate-x-1/2'
              return (
                <span
                  key={tick}
                  className={`absolute top-0 ${anchor}`}
                  style={{ left: `${at * 100}%` }}
                >
                  {formatNumber(tick)}
                </span>
              )
            })}
          </div>
          <span className="figures text-caption text-ink-3">km</span>
        </div>
        {/* Reading layer over the plots only (not the tick gutter). */}
        <div
          ref={overlayRef}
          aria-hidden="true"
          className="absolute inset-y-0 left-0 right-[3rem] cursor-crosshair touch-pan-y"
          onPointerDown={(event) => {
            if (event.pointerType !== 'mouse')
              event.currentTarget.setPointerCapture(event.pointerId)
            read(event)
          }}
          onPointerMove={(event) => {
            if (event.pointerType === 'mouse' || event.buttons > 0) read(event)
          }}
          onPointerUp={(event) => {
            if (event.pointerType !== 'mouse') onCursor(null)
          }}
          onPointerCancel={() => onCursor(null)}
          onPointerLeave={(event) => {
            if (event.pointerType === 'mouse') onCursor(null)
          }}
        />
      </div>
    </div>
  )
}
