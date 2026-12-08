import { useMemo } from 'react'

interface RouteTraceProps {
  /** Route in metres, east (x) and north (y); one point per sample boundary. */
  points: readonly { x: number; y: number }[]
  /** Index of the sample being read on the profile: its end point is marked. */
  cursor: number | null
  label: string
}

/** Width over height of the frame. */
const ASPECT = 4 / 3
const PADDING = 0.08
const GRID_M = 1000

/**
 * The route drawn alone, north up, on a 1 km grid (ui-ux.md §6: home-made SVG). It stands in for
 * the MapLibre map until the map comes (D-022, D-044), and marks the point read on the profile.
 */
export function RouteTrace({ points, cursor, label }: RouteTraceProps) {
  const frame = useMemo(() => {
    const xs = points.map((p) => p.x)
    const ys = points.map((p) => p.y)
    const [minX, maxX, minY, maxY] = [
      Math.min(...xs),
      Math.max(...xs),
      Math.min(...ys),
      Math.max(...ys),
    ]
    let width = (maxX - minX) * (1 + 2 * PADDING)
    let height = (maxY - minY) * (1 + 2 * PADDING)
    if (width / height > ASPECT) height = width / ASPECT
    else width = height * ASPECT
    const left = (minX + maxX) / 2 - width / 2
    const top = (minY + maxY) / 2 + height / 2
    const lines = (from: number, to: number) => {
      const first = Math.ceil(from / GRID_M) * GRID_M
      return Array.from(
        { length: Math.max(0, Math.floor((to - first) / GRID_M) + 1) },
        (_, i) => first + i * GRID_M,
      )
    }
    return {
      left,
      top,
      width,
      height,
      verticals: lines(left, left + width),
      horizontals: lines(top - height, top),
      // SVG's y runs down: north is drawn up by negating y.
      path: points.map((p) => `${p.x},${-p.y}`).join(' '),
    }
  }, [points])

  const place = (p: { x: number; y: number }) => ({
    left: `${((p.x - frame.left) / frame.width) * 100}%`,
    top: `${((frame.top - p.y) / frame.height) * 100}%`,
  })

  return (
    <div className="relative aspect-[4/3] bg-surface">
      <svg
        role="img"
        aria-label={label}
        viewBox={`${frame.left} ${-frame.top} ${frame.width} ${frame.height}`}
        className="absolute inset-0 size-full"
      >
        <g stroke="var(--color-rule)" strokeWidth={1} vectorEffect="non-scaling-stroke">
          {frame.verticals.map((x) => (
            <line
              key={`v${x}`}
              x1={x}
              x2={x}
              y1={-frame.top}
              y2={-frame.top + frame.height}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {frame.horizontals.map((y) => (
            <line
              key={`h${y}`}
              x1={frame.left}
              x2={frame.left + frame.width}
              y1={-y}
              y2={-y}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
        <polyline
          points={frame.path}
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {points[0] && (
        <span
          aria-hidden="true"
          className="absolute size-3.5 -translate-1/2 rounded-full border-2 border-ink bg-bg"
          style={place(points[0])}
        />
      )}
      {cursor !== null && points[cursor + 1] && (
        <span
          aria-hidden="true"
          className="absolute size-3 -translate-1/2 rounded-full bg-accent ring-2 ring-bg"
          style={place(points[cursor + 1])}
        />
      )}
    </div>
  )
}
