import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { METRIC_DIGITS, UNITS, formatDuration, type Bucket, type MetricKey } from '../lib/sensors'

type Props = {
  buckets: Bucket[]
  metric: MetricKey
  /** Bucket size in ms. */
  size: number
  now: number
  /** Draws the limit line and the above-limit zone. */
  limit?: number
}

const M = { top: 14, right: 16, bottom: 26, left: 44 }

/** Bucket means as one line; gaps break the line and are shaded, so offline stretches are visible. */
export default function HistoryChart({ buckets, metric, size, now, limit }: Props) {
  const boxRef = useRef<HTMLDivElement | null>(null)
  const [{ w, h: H }, setSize] = useState({ w: 0, h: 0 })
  const [hoverI, setHoverI] = useState<number | null>(null)

  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    measure()
    return () => ro.disconnect()
  }, [])

  const start = buckets[0]?.start ?? now
  const end = (buckets[buckets.length - 1]?.start ?? now) + size
  const mid = (b: Bucket) => b.start + size / 2
  const vals = buckets.map((b) => b.mean[metric]).filter((v): v is number => typeof v === 'number')
  const unit = UNITS[metric]
  const digits = METRIC_DIGITS[metric]

  const x = d3.scaleLinear().domain([start, end]).range([M.left, Math.max(M.left, w - M.right)])
  const ext = d3.extent(limit === undefined ? vals : vals.concat(limit)) as [number, number] | [undefined, undefined]
  const lo = ext[0] ?? 0
  const hi = ext[1] ?? 1
  const pad = Math.max(1, (hi - lo) * 0.12)
  const y = d3.scaleLinear().domain([lo - pad, hi + pad]).nice(4).range([H - M.bottom, M.top])
  const line = d3
    .line<Bucket>()
    .defined((b) => typeof b.mean[metric] === 'number')
    .x((b) => x(mid(b)))
    .y((b) => y(b.mean[metric] as number))
    .curve(d3.curveMonotoneX)
  const area = d3
    .area<Bucket>()
    .defined((b) => typeof b.mean[metric] === 'number')
    .x((b) => x(mid(b)))
    .y0(H - M.bottom)
    .y1((b) => y(b.mean[metric] as number))
    .curve(d3.curveMonotoneX)
  const xTicks = d3.scaleTime().domain([new Date(start), new Date(end)]).ticks(w < 520 ? 4 : 6)
  const timeFmt = d3.timeFormat('%H:%M')
  const hover = hoverI !== null ? buckets[hoverI] : undefined
  const hv = hover?.mean[metric]

  return (
    <div
      ref={boxRef}
      className="relative h-[280px] min-w-0"
      onMouseLeave={() => setHoverI(null)}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        const mx = e.clientX - r.left
        if (mx < M.left || mx > w - M.right || !buckets.length) return setHoverI(null)
        setHoverI(Math.min(buckets.length - 1, Math.max(0, Math.floor((x.invert(mx) - start) / size))))
      }}
    >
      {w > 0 && H > 0 && (
        <svg width={w} height={H} className="absolute inset-0 block">
          <defs>
            <linearGradient id="hist-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="[stop-color:rgb(var(--c-accent))]" stopOpacity={0.14} />
              <stop offset="100%" className="[stop-color:rgb(var(--c-accent))]" stopOpacity={0} />
            </linearGradient>
          </defs>
          {y.ticks(4).map((t) => (
            <g key={t}>
              <line x1={M.left} x2={w - M.right} y1={y(t)} y2={y(t)} className="stroke-line" />
              <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted text-[11px] tabular-nums">
                {d3.format('~s')(t)}
              </text>
            </g>
          ))}
          {/* gaps: the sensor sent nothing */}
          {buckets.map((b) =>
            b.n === 0 && b.start < now ? (
              <rect key={b.start} x={x(b.start)} y={M.top} width={Math.max(1, x(b.start + size) - x(b.start))} height={H - M.top - M.bottom} className="fill-down/[.07]" />
            ) : null
          )}
          {limit !== undefined && (
            <>
              <rect x={M.left} y={M.top} width={Math.max(0, w - M.left - M.right)} height={Math.max(0, y(limit) - M.top)} className="fill-warn/[.07]" />
              <line x1={M.left} x2={w - M.right} y1={y(limit)} y2={y(limit)} className="stroke-warn" strokeDasharray="4 3" />
              <text x={w - M.right} y={y(limit) - 6} textAnchor="end" className="fill-warn-ink text-[11px] font-medium">
                limit {limit}
              </text>
            </>
          )}
          <path d={area(buckets) ?? ''} fill="url(#hist-fill)" />
          <path d={line(buckets) ?? ''} fill="none" className="stroke-accent" strokeWidth={1.75} strokeLinejoin="round" />
          {xTicks.map((t) => (
            <text key={+t} x={x(+t)} y={H - 6} textAnchor="middle" className="fill-muted text-[11px] tabular-nums">
              {timeFmt(t)}
            </text>
          ))}
          {hover && (
            <>
              <line x1={x(mid(hover))} x2={x(mid(hover))} y1={M.top} y2={H - M.bottom} className="stroke-ink/20" />
              {typeof hv === 'number' && <circle cx={x(mid(hover))} cy={y(hv)} r={4} className="fill-accent stroke-card" strokeWidth={2} />}
            </>
          )}
        </svg>
      )}
      {vals.length === 0 && w > 0 && <div className="absolute inset-0 grid place-items-center text-[13px] text-muted">No readings in this range</div>}
      {hover && (
        <div
          className="pointer-events-none absolute rounded-lg bg-tip px-2.5 py-1.5 text-white shadow-pop"
          style={{ left: Math.min(x(mid(hover)) + 12, w - 190), top: typeof hv === 'number' ? Math.max(0, y(hv) - 52) : M.top }}
        >
          <div className="text-[15px] font-medium tabular-nums">
            {typeof hv === 'number' ? (
              <>
                {hv.toFixed(digits + 1)} <span className="text-[12px] font-normal text-white/60">{unit}</span>
              </>
            ) : (
              'No data'
            )}
          </div>
          <div className="text-[12px] text-white/60 tabular-nums">
            {timeFmt(new Date(hover.start))}–{timeFmt(new Date(hover.start + size))} · {formatDuration(size)} avg
          </div>
        </div>
      )}
    </div>
  )
}
