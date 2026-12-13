import { useEffect, useMemo, useRef, useState } from 'react'
import * as d3 from 'd3'
import { clsx } from 'clsx'
import { SALINITY_LIMIT, STATUS_BG, WINDOW_MS, fmt, formatAgo, type SensorRow } from '../lib/sensors'
import StatusChip from './StatusChip'

type Props = {
  rows: SensorRow[]
  selectedId?: string
  onSelect: (id: string) => void
  now: number
}

type P = { t: number; v: number }

const M = { top: 14, right: 14, bottom: 26, left: 40 }
const timeFmt = d3.timeFormat('%H:%M')
/** Readings arrive every second; the line shows 10 s means so noise does not hide the level. */
const BUCKET_MS = 10_000

export default function SensorChart({ rows, selectedId, onSelect, now }: Props) {
  const boxRef = useRef<HTMLDivElement | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const { w, h: H } = size
  const [hoverT, setHoverT] = useState<number | null>(null)

  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    measure()
    return () => ro.disconnect()
  }, [])

  const row = rows.find((r) => r.device.id === selectedId) ?? rows[0]
  const lastTs = row?.points[row.points.length - 1]?.ts ?? 0
  const end = Math.max(now, lastTs)
  const start = end - WINDOW_MS

  const data: P[] = useMemo(
    () =>
      d3
        .rollups(
          (row?.points ?? []).filter((p) => p.ts >= start && typeof p.metrics.salinity === 'number'),
          (ps) => ({ t: d3.mean(ps, (p) => p.ts) as number, v: d3.mean(ps, (p) => p.metrics.salinity) as number }),
          (p) => Math.floor(p.ts / BUCKET_MS)
        )
        .map(([, d]) => d)
        .sort((a, b) => a.t - b.t),
    [row, start]
  )

  const x = d3.scaleLinear().domain([start, end]).range([M.left, Math.max(M.left, w - M.right)])
  const [lo, hi] = d3.extent(data.map((d) => d.v).concat(SALINITY_LIMIT)) as [number, number]
  const pad = Math.max(1, (hi - lo) * 0.15)
  const y = d3.scaleLinear().domain([lo - pad, hi + pad]).nice(4).range([H - M.bottom, M.top])
  const line = d3.line<P>().x((d) => x(d.t)).y((d) => y(d.v)).curve(d3.curveMonotoneX)
  const xTicks = d3.scaleTime().domain([new Date(start), new Date(end)]).ticks(5)
  const last = data[data.length - 1]

  let hover: P | undefined
  if (hoverT !== null && data.length) {
    const i = d3.bisector((d: P) => d.t).center(data, hoverT)
    hover = data[i]
  }

  const value = row?.latest?.metrics.salinity
  const short = (name: string) => name.replace(/^Sensor\s+/i, '')

  return (
    <div className="card flex h-[360px] min-w-0 flex-col p-4">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[13px] text-ink-2">
            Salinity · <span className="text-ink">{row?.device.name ?? '—'}</span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold leading-none tabular-nums">{fmt(value)}</span>
            {value !== undefined && <span className="text-ink-2">PSU</span>}
            {row && row.status !== 'ok' && (
              <span className="self-center">
                <StatusChip status={row.status} suffix={row.status === 'offline' && row.latest ? formatAgo(now - row.latest.ts) : undefined} />
              </span>
            )}
          </div>
        </div>
        {rows.length > 1 && (
          <div className="flex max-w-full min-w-0 rounded-lg bg-soft p-0.5" role="tablist">
            {rows.map((r) => {
              const active = r.device.id === row?.device.id
              return (
                <button
                  key={r.device.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelect(r.device.id)}
                  className={clsx(
                    'flex h-7 min-w-0 items-center gap-1.5 rounded-md px-2.5 text-[13px]',
                    active ? 'bg-card text-ink shadow-card' : 'text-ink-2 hover:text-ink'
                  )}
                >
                  <span className={clsx('h-1.5 w-1.5 shrink-0 rounded-full', STATUS_BG[r.status])} />
                  <span className="truncate">{short(r.device.name)}</span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div
        ref={boxRef}
        className="relative min-h-0 flex-1"
        onMouseLeave={() => setHoverT(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const mx = e.clientX - r.left
          setHoverT(mx < M.left || mx > w - M.right ? null : x.invert(mx))
        }}
      >
        {w > 0 && H > 0 && (
          <svg width={w} height={H} className="absolute inset-0 block">
            {y.ticks(4).map((t) => (
              <g key={t}>
                <line x1={M.left} x2={w - M.right} y1={y(t)} y2={y(t)} className="stroke-line" />
                <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted text-[11px] tabular-nums">
                  {t}
                </text>
              </g>
            ))}
            {/* above-limit zone */}
            <rect x={M.left} y={M.top} width={Math.max(0, w - M.left - M.right)} height={Math.max(0, y(SALINITY_LIMIT) - M.top)} className="fill-warn/[.07]" />
            <line x1={M.left} x2={w - M.right} y1={y(SALINITY_LIMIT)} y2={y(SALINITY_LIMIT)} className="stroke-warn" strokeDasharray="4 3" />
            <text x={w - M.right} y={y(SALINITY_LIMIT) - 6} textAnchor="end" className="fill-warn-ink text-[11px] font-medium">
              limit {SALINITY_LIMIT}
            </text>
            {data.length > 1 && (
              <path d={line(data) ?? ''} fill="none" className="stroke-accent" strokeWidth={1.75} strokeLinejoin="round" />
            )}
            {last && <circle cx={x(last.t)} cy={y(last.v)} r={3.5} className="fill-accent stroke-card" strokeWidth={2} />}
            {xTicks.map((t) => (
              <text key={+t} x={x(+t)} y={H - 6} textAnchor="middle" className="fill-muted text-[11px] tabular-nums">
                {timeFmt(t)}
              </text>
            ))}
            {hover && (
              <>
                <line x1={x(hover.t)} x2={x(hover.t)} y1={M.top} y2={H - M.bottom} className="stroke-ink/20" />
                <circle cx={x(hover.t)} cy={y(hover.v)} r={4} className="fill-accent stroke-card" strokeWidth={2} />
              </>
            )}
          </svg>
        )}
        {data.length === 0 && w > 0 && (
          <div className="absolute inset-0 grid place-items-center text-[13px] text-muted">
            No readings in the last 5 min
          </div>
        )}
        {hover && (
          <div
            className="pointer-events-none absolute rounded-lg bg-tip px-2.5 py-1.5 text-white shadow-pop"
            style={{ left: Math.min(x(hover.t) + 12, w - 170), top: Math.max(0, y(hover.v) - 48) }}
          >
            <div className="text-[15px] font-medium tabular-nums">
              {hover.v.toFixed(2)} <span className="text-[12px] font-normal text-white/60">PSU</span>
            </div>
            <div className="text-[12px] text-white/60 tabular-nums">{new Date(hover.t).toLocaleTimeString()} · 10 s avg</div>
          </div>
        )}
      </div>
    </div>
  )
}
