import type { Device, Telemetry } from '../types/iot'

/** Salinity at or above this is a problem. Placeholder: set it from the crop's tolerance. */
export const SALINITY_LIMIT = 60
/** No reading for this long means the sensor is offline. */
export const OFFLINE_AFTER_MS = 60_000
/** Comparison window for deltas, sparklines and the chart. */
export const WINDOW_MS = 5 * 60_000

export const UNITS = { salinity: 'PSU', temperature: '°C', humidity: '%', light: 'lux' } as const
export type MetricKey = keyof typeof UNITS

export type SensorStatus = 'ok' | 'high' | 'offline' | 'nodata'

export const STATUS_LABEL: Record<SensorStatus, string> = {
  ok: 'Normal',
  high: 'Above limit',
  offline: 'Offline',
  nodata: 'No data'
}
/** Token name per status: accent = healthy, warn = above limit, down = offline. */
export const STATUS_TOKEN: Record<SensorStatus, string> = {
  ok: 'accent',
  high: 'warn',
  offline: 'down',
  nodata: 'muted'
}
export const STATUS_BG: Record<SensorStatus, string> = {
  ok: 'bg-accent',
  high: 'bg-warn',
  offline: 'bg-down',
  nodata: 'bg-muted'
}

export type SensorRow = {
  device: Device
  latest?: Telemetry
  status: SensorStatus
  /** This device's readings, oldest first. */
  points: Telemetry[]
}

export function buildRows(devices: Device[], series: Telemetry[], latest: Record<string, Telemetry>, now: number): SensorRow[] {
  const byId = new Map<string, Telemetry[]>()
  for (const t of series) {
    let list = byId.get(t.deviceId)
    if (!list) byId.set(t.deviceId, (list = []))
    list.push(t)
  }
  return devices.map((device) => {
    const last = latest[device.id]
    let status: SensorStatus
    if (!last) status = 'nodata'
    else if (now - last.ts > OFFLINE_AFTER_MS) status = 'offline'
    else if ((last.metrics.salinity ?? -Infinity) >= SALINITY_LIMIT) status = 'high'
    else status = 'ok'
    return { device, latest: last, status, points: byId.get(device.id) ?? [] }
  })
}

const RANK: Record<SensorStatus, number> = { high: 0, offline: 1, nodata: 2, ok: 3 }
export function sortByAttention(rows: SensorRow[]) {
  return [...rows].sort((a, b) => RANK[a.status] - RANK[b.status] || a.device.name.localeCompare(b.device.name))
}

export const isLive = (r: SensorRow) => r.status === 'ok' || r.status === 'high'
const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)

/** The last reading at or before ts; undefined when there is none (never a fake value). */
export function valueAt(points: Telemetry[], ts: number): Telemetry | undefined {
  let lo = 0
  let hi = points.length - 1
  let found: Telemetry | undefined
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (points[mid].ts <= ts) {
      found = points[mid]
      lo = mid + 1
    } else hi = mid - 1
  }
  return found
}

export type Aggregate = {
  current?: number
  base?: number
  spark: number[]
  count: number
  top?: SensorRow
}

/** avg or max of a metric over the sensors that are online now, plus its value WINDOW_MS ago. */
export function aggregate(rows: SensorRow[], key: MetricKey, kind: 'avg' | 'max', now: number): Aggregate {
  const live = rows.filter(isLive)
  const reduce = (vals: number[]) =>
    vals.length === 0 ? undefined : kind === 'avg' ? vals.reduce((a, b) => a + b, 0) / vals.length : Math.max(...vals)
  const at = (ts?: number) =>
    reduce(live.map((r) => (ts === undefined ? r.latest : valueAt(r.points, ts))?.metrics[key]).filter(isNum))
  const spark: number[] = []
  for (let i = 0; i <= 30; i++) {
    const v = at(now - WINDOW_MS + (i * WINDOW_MS) / 30)
    if (isNum(v)) spark.push(v)
  }
  let top: SensorRow | undefined
  if (kind === 'max') {
    for (const r of live) {
      const v = r.latest?.metrics[key]
      if (isNum(v) && (!top || v > (top.latest?.metrics[key] ?? -Infinity))) top = r
    }
  }
  return { current: at(), base: at(now - WINDOW_MS), spark, count: live.length, top }
}

export function fmt(n: number | undefined, digits = 1) {
  return isNum(n) ? n.toFixed(digits) : '—'
}

export function formatAgo(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

/** A span as "17h 35m" / "45m" / "<1m". */
export function formatDuration(ms: number) {
  const m = Math.floor(ms / 60_000)
  if (m < 1) return ms > 0 ? '<1m' : '0m'
  const h = Math.floor(m / 60)
  if (h === 0) return `${m}m`
  return m % 60 ? `${h}h ${m % 60}m` : `${h}h`
}

export const METRIC_LABEL: Record<MetricKey, string> = {
  salinity: 'Salinity',
  temperature: 'Temperature',
  humidity: 'Humidity',
  light: 'Light'
}
export const METRIC_DIGITS: Record<MetricKey, number> = { salinity: 1, temperature: 1, humidity: 1, light: 0 }
export const METRICS = Object.keys(UNITS) as MetricKey[]

export type Bucket = {
  start: number
  /** Readings in this bucket; 0 = gap (sensor sent nothing). */
  n: number
  mean: Partial<Record<MetricKey, number>>
}

/**
 * One device's readings over [start, end) in fixed buckets, gaps included.
 * Averages are per bucket, so a stretch of 1-s readings does not outweigh hours of 1-min readings.
 */
export function bucketize(points: Telemetry[], start: number, end: number, size: number): Bucket[] {
  const count = Math.ceil((end - start) / size)
  const sums = Array.from({ length: count }, () => ({ n: 0, s: {} as Record<string, number>, c: {} as Record<string, number> }))
  for (const p of points) {
    if (p.ts < start || p.ts >= end) continue
    const b = sums[Math.floor((p.ts - start) / size)]
    b.n++
    for (const k of METRICS) {
      const v = p.metrics[k]
      if (isNum(v)) {
        b.s[k] = (b.s[k] ?? 0) + v
        b.c[k] = (b.c[k] ?? 0) + 1
      }
    }
  }
  return sums.map((b, i) => {
    const mean: Bucket['mean'] = {}
    for (const k of METRICS) if (b.c[k]) mean[k] = b.s[k] / b.c[k]
    return { start: start + i * size, n: b.n, mean }
  })
}

/** A token as a colour string, for libraries that need a literal colour (Leaflet). */
export function tokenColor(name: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(`--c-${name}`).trim()
  return v ? `rgb(${v.split(/\s+/).join(',')})` : '#888'
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
}
