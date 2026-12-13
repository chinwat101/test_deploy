/*
 * Home: "Is every soil sensor OK right now?"
 *   Numbers: sensors online · highest salinity vs limit · avg temperature, humidity, light (online sensors only).
 *   Problems: salinity >= SALINITY_LIMIT → amber; no reading for OFFLINE_AFTER_MS → red "Offline".
 *   Action: click a pin, tab or row → the chart and map follow that sensor.
 * Deviations from the house style:
 *   - Dark tokens exist but are pinned behind data-theme="dark" until dark mode is checked on screenshots.
 *   - Status colours (amber / red) also drive the map pins, so every pin colour has a legend.
 */
import { useMemo, useState } from 'react'
import Sidebar from '../components/Sidebar'
import TopBar from '../components/TopBar'
import MapPanel from '../components/MapPanel'
import SensorChart from '../components/SensorChart'
import SensorTable from '../components/SensorTable'
import KpiCard, { LimitBar, Sparkline, type Delta } from '../components/KpiCard'
import StatusChip from '../components/StatusChip'
import AddSensorModal from '../components/AddSensorModal'
import Icon from '../components/Icon'
import { useNow } from '../lib/useNow'
import { useTelemetryStore } from '../store/telemetry'
import { SALINITY_LIMIT, STATUS_BG, aggregate, buildRows, fmt, formatAgo, sortByAttention, type Aggregate } from '../lib/sensors'

type Key = 'dashboard' | 'map' | 'history' | 'overview' | 'register'
type Props = {
  activeKey: Key
  onNavigate: (key: Key) => void
}

/** Change against WINDOW_MS ago. lowerIsBetter flips the colours; otherwise neutral grey. */
function delta(a: Aggregate, digits: number, lowerIsBetter?: boolean): Delta | undefined {
  if (a.current === undefined || a.base === undefined) return undefined
  const diff = a.current - a.base
  const step = 10 ** -digits
  if (Math.abs(diff) < step / 2) return { text: `±${(0).toFixed(digits)}`, tone: 'neutral' }
  const text = `${diff > 0 ? '▲' : '▼'} ${Math.abs(diff).toFixed(digits)}`
  if (!lowerIsBetter) return { text, tone: 'neutral' }
  return { text, tone: diff > 0 ? 'bad' : 'good' }
}

export default function Dashboard({ activeKey, onNavigate }: Props) {
  const devices = useTelemetryStore((s) => s.devices)
  const series = useTelemetryStore((s) => s.series)
  const latest = useTelemetryStore((s) => s.latest)
  const addDevice = useTelemetryStore((s) => s.addDevice)
  const [openAdd, setOpenAdd] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const now = useNow(1000)

  const rows = useMemo(() => sortByAttention(buildRows(devices, series, latest, now)), [devices, series, latest, now])
  const selId = selectedId ?? rows[0]?.device.id
  const loading = series.length === 0 && devices.length > 0

  const sal = useMemo(() => aggregate(rows, 'salinity', 'max', now), [rows, now])
  const temp = useMemo(() => aggregate(rows, 'temperature', 'avg', now), [rows, now])
  const hum = useMemo(() => aggregate(rows, 'humidity', 'avg', now), [rows, now])
  const light = useMemo(() => aggregate(rows, 'light', 'avg', now), [rows, now])

  const online = sal.count
  const offline = rows.filter((r) => r.status === 'offline' || r.status === 'nodata').length
  const high = rows.filter((r) => r.status === 'high').length
  const lastTs = Math.max(0, ...Object.values(latest).map((t) => t.ts))
  const val = (a: Aggregate, digits: number) => (loading ? undefined : fmt(a.current, digits))
  const avgOf = `avg of ${online}`
  const vs = <span>vs 5m ago · {avgOf}</span>

  return (
    <div className="flex bg-page">
      <Sidebar activeKey={activeKey} onSelect={onNavigate} />
      <div className="min-h-screen min-w-0 flex-1">
        <TopBar title="Home / Dashboard" onUserClick={() => onNavigate('overview')} />
        <div className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-semibold">Soil monitoring</h1>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-card px-3 text-[13px] text-ink-2 tabular-nums">
                <span className={`h-1.5 w-1.5 rounded-full ${lastTs && now - lastTs < 60_000 ? 'bg-live' : 'bg-muted'}`} />
                {lastTs ? `Updated ${formatAgo(now - lastTs)}` : 'Waiting for data'}
              </span>
              <span className="hidden h-8 items-center rounded-full border border-line bg-card px-3 text-[13px] text-ink-2 sm:inline-flex">Last 5 min</span>
              <button
                onClick={() => setOpenAdd(true)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent px-3 text-[13px] font-medium text-white hover:bg-accent/90"
              >
                <Icon name="plus" /> Add sensor
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-6 xl:grid-cols-5">
            <KpiCard
              label="Sensors online"
              className="col-span-2 md:col-span-3 xl:col-span-1"
              icon="sensor"
              value={loading ? undefined : String(online)}
              unit={`/ ${rows.length}`}
              chip={offline > 0 ? <StatusChip status="offline" suffix={String(offline)} /> : undefined}
              baseline={<span>{high > 0 ? `${high} above limit` : 'all within limit'}</span>}
            >
              <div className="flex h-7 items-center gap-1">
                {rows.map((r) => (
                  <span key={r.device.id} title={r.device.name} className={`h-1.5 flex-1 rounded-full ${STATUS_BG[r.status]}`} />
                ))}
              </div>
            </KpiCard>
            <KpiCard
              label="Highest salinity"
              className="col-span-2 md:col-span-3 xl:col-span-1"
              icon="waves"
              value={val(sal, 1)}
              unit="PSU"
              chip={sal.current !== undefined && sal.current >= SALINITY_LIMIT ? <StatusChip status="high" /> : undefined}
              delta={delta(sal, 1, true)}
              baseline={
                <span className="truncate">
                  {sal.top ? `${sal.top.device.name.replace(/^Sensor\s+/i, '')} · ` : ''}limit {SALINITY_LIMIT}
                </span>
              }
            >
              <LimitBar value={sal.current} limit={SALINITY_LIMIT} />
            </KpiCard>
            <KpiCard className="md:col-span-2 xl:col-span-1" label="Temperature" icon="thermometer" value={val(temp, 1)} unit="°C" delta={delta(temp, 1)} baseline={vs}>
              <Sparkline values={temp.spark} />
            </KpiCard>
            <KpiCard className="md:col-span-2 xl:col-span-1" label="Humidity" icon="droplet" value={val(hum, 1)} unit="%" delta={delta(hum, 1)} baseline={vs}>
              <Sparkline values={hum.spark} />
            </KpiCard>
            <KpiCard className="col-span-2 md:col-span-2 xl:col-span-1" label="Light" icon="sun" value={val(light, 0)} unit="lux" delta={delta(light, 0)} baseline={vs}>
              <Sparkline values={light.spark} />
            </KpiCard>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            <div className="min-w-0 lg:col-span-3">
              <SensorChart rows={rows} selectedId={selId} onSelect={setSelectedId} now={now} />
            </div>
            <div className="min-w-0 lg:col-span-2">
              <MapPanel rows={rows} selectedId={selId} onSelect={setSelectedId} now={now} hidden={openAdd} />
            </div>
          </div>

          <SensorTable rows={rows} selectedId={selId} onSelect={setSelectedId} onAdd={() => setOpenAdd(true)} now={now} />
        </div>
      </div>
      <AddSensorModal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onSave={({ deviceName, ownerName, ownerLastName, lat, lon }) => {
          const name = deviceName || [ownerName, ownerLastName].filter(Boolean).join(' ') || 'New Sensor'
          addDevice({
            id: `tmp-${Date.now()}`,
            name,
            status: 'online',
            lastSeen: Date.now(),
            lat,
            lon
          })
        }}
      />
    </div>
  )
}
