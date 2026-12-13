/*
 * History: "How did this sensor do over the period, and when was it above the limit?"
 *   Numbers (selected sensor and range): avg salinity · peak salinity · time above limit · data coverage.
 *   Problems: bucket mean >= SALINITY_LIMIT → amber (strip, chart zone, table); no readings in a bucket → red gap.
 *   Action: pick sensor / range / metric; Export CSV downloads the raw readings of the range.
 * Averages are per bucket (lib/sensors.ts bucketize), because recent readings arrive every second and older
 * ones every minute; a plain mean would weigh the last few minutes like hours.
 * Words: page and table in English like Home; the language of the whole app is still undecided (note.md).
 */
import { useMemo, useState } from 'react'
import { clsx } from 'clsx'
import * as d3 from 'd3'
import Page, { PageHeader } from '../components/Page'
import type { PageKey } from '../components/Sidebar'
import KpiCard, { LimitBar } from '../components/KpiCard'
import HistoryChart from '../components/HistoryChart'
import Picker from '../components/Picker'
import Segmented from '../components/Segmented'
import StatusChip from '../components/StatusChip'
import Icon from '../components/Icon'
import { useNow } from '../lib/useNow'
import { useSensorRows } from '../lib/useSensors'
import {
  METRICS,
  METRIC_DIGITS,
  METRIC_LABEL,
  OFFLINE_AFTER_MS,
  SALINITY_LIMIT,
  STATUS_BG,
  UNITS,
  bucketize,
  fmt,
  formatDuration,
  type Bucket,
  type MetricKey
} from '../lib/sensors'
import { useUiStore } from '../store/ui'
import { fullName, useUserStore } from '../store/users'

type Props = { activeKey: PageKey; onNavigate: (key: PageKey) => void }
type Range = '1h' | '6h' | '24h'

const MIN = 60_000
const RANGES: Record<Range, { ms: number; bucket: number }> = {
  '1h': { ms: 60 * MIN, bucket: MIN },
  '6h': { ms: 6 * 60 * MIN, bucket: 5 * MIN },
  '24h': { ms: 24 * 60 * MIN, bucket: 10 * MIN }
}
const PAGE = 30
/** Readings are at most 1 min apart; a longer silence is a gap. */
const GAP_MS = 2 * MIN

export default function HistoryPage({ activeKey, onNavigate }: Props) {
  // Bucketing 24 h is cheap, but there is no need to redo it every second.
  const now = useNow(5000)
  const rows = useSensorRows(now)
  const users = useUserStore((s) => s.users)
  const { sensorId, setSensorId } = useUiStore()
  const [range, setRange] = useState<Range>('24h')
  const [metric, setMetric] = useState<MetricKey>('salinity')
  const [limitRows, setLimitRows] = useState(PAGE)

  const row = rows.find((r) => r.device.id === sensorId) ?? rows[0]
  const { ms, bucket } = RANGES[range]
  const end = Math.floor(now / bucket) * bucket + bucket
  const start = end - ms
  const buckets = useMemo(() => (row ? bucketize(row.points, start, end, bucket) : []), [row, start, end, bucket])

  // Each bucket counts for the part of it that has happened (the current one is partial).
  const dur = (b: Bucket) => Math.max(0, Math.min(bucket, now - b.start))
  const total = d3.sum(buckets, dur)
  const filled = buckets.filter((b) => b.n > 0)
  const salMeans = filled.map((b) => b.mean.salinity).filter((v): v is number => typeof v === 'number')
  const avgSal = salMeans.length ? d3.mean(salMeans) : undefined
  const isAbove = (b: Bucket) => (b.mean.salinity ?? -Infinity) >= SALINITY_LIMIT
  const aboveMs = d3.sum(buckets.filter(isAbove), dur)
  // Gaps from the raw timestamps over exactly the range: any silence longer than GAP_MS, plus the silence
  // since the last reading once the sensor counts as offline. Bucket-level gaps would miss partial buckets.
  const gapMs = useMemo(() => {
    if (!row) return 0
    const from = now - ms
    let prev = from
    let gap = 0
    for (const p of row.points) {
      if (p.ts < from) continue
      if (p.ts > now) break
      if (p.ts - prev > GAP_MS) gap += p.ts - prev - MIN
      prev = p.ts
    }
    if (now - prev > OFFLINE_AFTER_MS) gap += now - prev
    return Math.min(ms, gap)
  }, [row, now, ms])
  const coverage = row ? 1 - gapMs / ms : undefined

  // Peak: the highest raw reading in the range, with its time.
  const peak = useMemo(() => {
    let best: { v: number; ts: number } | undefined
    for (const p of row?.points ?? []) {
      const v = p.metrics.salinity
      if (p.ts >= start && p.ts < end && typeof v === 'number' && (!best || v > best.v)) best = { v, ts: p.ts }
    }
    return best
  }, [row, start, end])

  const owner = (ownerId?: string) => {
    const u = users.find((x) => x.id === ownerId)
    return u ? fullName(u) : undefined
  }
  const pct = (part: number) => (total ? `${Math.round((part / total) * 100)}%` : '—')
  const loading = !row || (row.points.length === 0 && row.status !== 'nodata')
  const timeFmt = d3.timeFormat('%H:%M')

  // Table: newest first, a run of empty buckets folded into one "No data" row.
  const tableRows = useMemo(() => {
    const out: { start: number; end: number; b?: Bucket }[] = []
    for (let i = buckets.length - 1; i >= 0; i--) {
      const b = buckets[i]
      if (b.start >= now) continue
      const prev = out[out.length - 1]
      if (b.n === 0 && prev && !prev.b) prev.start = b.start
      else out.push({ start: b.start, end: b.start + bucket, b: b.n ? b : undefined })
    }
    return out
  }, [buckets, bucket, now])

  const exportCsv = () => {
    if (!row) return
    const pts = row.points.filter((p) => p.ts >= start && p.ts < end)
    const head = ['timestamp', ...METRICS.map((k) => `${k}_${UNITS[k].replace('°', '')}`)].join(',')
    const lines = pts.map((p) => [new Date(p.ts).toISOString(), ...METRICS.map((k) => p.metrics[k]?.toFixed(3) ?? '')].join(','))
    const blob = new Blob([[head, ...lines].join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${row.device.id}_${range}_${d3.timeFormat('%Y%m%d-%H%M')(new Date(now))}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <Page activeKey={activeKey} onNavigate={onNavigate} crumb="History / Measurement">
      <div className="space-y-5 p-6">
        <PageHeader title="Measurement history">
          <Picker
            value={row?.device.id}
            onChange={setSensorId}
            items={rows.map((r) => ({
              value: r.device.id,
              label: r.device.name,
              detail: owner(r.device.ownerId),
              lead: <span className={clsx('h-2 w-2 shrink-0 rounded-full', STATUS_BG[r.status])} />
            }))}
          />
          <Segmented<Range>
            value={range}
            onChange={(r) => {
              setRange(r)
              setLimitRows(PAGE)
            }}
            options={[
              { value: '1h', label: '1h' },
              { value: '6h', label: '6h' },
              { value: '24h', label: '24h' }
            ]}
          />
          <button
            onClick={exportCsv}
            disabled={!filled.length}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-card px-3 text-[13px] font-medium text-ink hover:bg-soft disabled:cursor-not-allowed disabled:text-muted"
          >
            <Icon name="download" /> Export CSV
          </button>
        </PageHeader>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Avg salinity"
            icon="waves"
            value={loading ? undefined : fmt(avgSal)}
            unit="PSU"
            chip={avgSal !== undefined && avgSal >= SALINITY_LIMIT ? <StatusChip status="high" /> : undefined}
            baseline={<span>limit {SALINITY_LIMIT}</span>}
          >
            <LimitBar value={avgSal} limit={SALINITY_LIMIT} />
          </KpiCard>
          <KpiCard
            label="Peak salinity"
            icon="alert"
            value={loading ? undefined : fmt(peak?.v)}
            unit="PSU"
            baseline={<span>{peak ? `at ${timeFmt(new Date(peak.ts))}` : '—'}</span>}
          >
            <LimitBar value={peak?.v} limit={SALINITY_LIMIT} />
          </KpiCard>
          <KpiCard
            label="Time above limit"
            icon="history"
            value={loading ? undefined : filled.length ? formatDuration(aboveMs) : '—'}
            baseline={<span>{filled.length ? `${pct(aboveMs)} of ${range}` : '—'}</span>}
          >
            <Strip buckets={buckets} now={now} tone={(b) => (b.n === 0 ? 'bg-soft' : isAbove(b) ? 'bg-warn' : 'bg-line-strong/70')} />
          </KpiCard>
          <KpiCard
            label="Data coverage"
            icon="sensor"
            value={loading ? undefined : coverage === undefined ? '—' : `${Math.floor(coverage * 1000) / 10}`}
            unit="%"
            baseline={<span className={clsx(gapMs > 0 && 'font-medium text-down')}>{gapMs > 0 ? `gaps ${formatDuration(gapMs)}` : 'no gaps'}</span>}
          >
            <Strip buckets={buckets} now={now} tone={(b) => (b.n === 0 ? 'bg-down' : 'bg-line-strong/70')} />
          </KpiCard>
        </div>

        <div className="card p-4">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[13px] text-ink-2">
                {METRIC_LABEL[metric]} · <span className="text-ink">{row?.device.name ?? '—'}</span>
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold leading-none tabular-nums">
                  {fmt(filled.length ? d3.mean(filled, (b) => b.mean[metric]) : undefined, METRIC_DIGITS[metric])}
                </span>
                <span className="text-ink-2">{UNITS[metric]}</span>
                <span className="text-[13px] text-muted">avg {range}</span>
              </div>
            </div>
            <Segmented<MetricKey> value={metric} onChange={setMetric} options={METRICS.map((k) => ({ value: k, label: METRIC_LABEL[k] }))} />
          </div>
          <HistoryChart buckets={buckets} metric={metric} size={bucket} now={now} limit={metric === 'salinity' ? SALINITY_LIMIT : undefined} />
        </div>

        <div className="card overflow-hidden">
          <div className="flex h-14 items-center justify-between gap-3 border-b border-line px-4">
            <div className="flex items-baseline gap-2">
              <span className="font-medium">Readings</span>
              <span className="text-[13px] text-muted">{formatDuration(bucket)} avg</span>
            </div>
            <span className="text-[13px] text-muted tabular-nums">{tableRows.length} rows</span>
          </div>
          {tableRows.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-muted">No readings in this range</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[13px] tabular-nums sm:min-w-[600px]">
                <thead>
                  <tr className="border-b border-line text-left text-muted [&>th]:h-9 [&>th]:px-3 [&>th]:font-normal sm:[&>th]:px-4">
                    <th>Time</th>
                    <th className="text-right">Salinity PSU</th>
                    <th className="text-right">Temp °C</th>
                    {/* phones keep time, salinity and temperature; the rest is in the chart tabs and the CSV */}
                    <th className="hidden text-right sm:table-cell">Humidity %</th>
                    <th className="hidden text-right sm:table-cell">Light lux</th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows.slice(0, limitRows).map((r) => {
                    const above = r.b && isAbove(r.b)
                    return (
                      <tr key={r.start} className={clsx('border-b border-line last:border-0 [&>td]:h-10 [&>td]:px-3 sm:[&>td]:px-4', !r.b && 'text-muted')}>
                        <td className="text-ink-2">
                          <span className="flex flex-wrap items-center gap-x-2">
                            {timeFmt(new Date(r.start))}–{timeFmt(new Date(Math.min(r.end, now)))}
                            {!r.b && <StatusChip status="nodata" suffix={formatDuration(Math.min(r.end, now) - r.start)} />}
                          </span>
                        </td>
                        <td className={clsx('text-right', above && 'font-medium text-warn-ink')}>{fmt(r.b?.mean.salinity)}</td>
                        <td className="text-right">{fmt(r.b?.mean.temperature)}</td>
                        <td className="hidden text-right sm:table-cell">{fmt(r.b?.mean.humidity)}</td>
                        <td className="hidden text-right sm:table-cell">{fmt(r.b?.mean.light, 0)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {tableRows.length > limitRows && (
                <div className="border-t border-line p-2 text-center">
                  <button onClick={() => setLimitRows((n) => n + PAGE)} className="h-8 rounded-lg px-3 text-[13px] text-ink-2 hover:bg-soft">
                    Show more · {tableRows.length - limitRows}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Page>
  )
}

/** One thin bar per bucket across the range (uptime-bar style). */
function Strip({ buckets, now, tone }: { buckets: Bucket[]; now: number; tone: (b: Bucket) => string }) {
  const past = buckets.filter((b) => b.start < now)
  return (
    <div className="flex h-7 items-center gap-px">
      {past.map((b) => (
        <span key={b.start} className={clsx('h-4 min-w-0 flex-1 rounded-[1px]', tone(b))} />
      ))}
    </div>
  )
}
