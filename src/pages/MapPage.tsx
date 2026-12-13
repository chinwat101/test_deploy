/*
 * Map: "Where are my sensors, and which one needs a visit?"
 *   Numbers: per sensor status, salinity vs limit, last seen; counts per status in the filter.
 *   Problems: amber = salinity >= SALINITY_LIMIT, red = no reading for OFFLINE_AFTER_MS (lib/sensors.ts).
 *   Action: pick a sensor in the list or on the map → it opens in place with all readings and a link to History.
 * Layout: list left (problems first) + map right; phone = map on top, list under it.
 */
import { useEffect, useRef, useState } from 'react'
import { clsx } from 'clsx'
import Page, { PageHeader } from '../components/Page'
import type { PageKey } from '../components/Sidebar'
import MapPanel from '../components/MapPanel'
import Segmented from '../components/Segmented'
import StatusChip from '../components/StatusChip'
import UpdatedPill from '../components/UpdatedPill'
import Icon from '../components/Icon'
import { useNow } from '../lib/useNow'
import { useLastUpdate, useSensorRows } from '../lib/useSensors'
import { SALINITY_LIMIT, STATUS_BG, fmt, formatAgo, isLive, type SensorRow } from '../lib/sensors'
import { useUiStore } from '../store/ui'
import { fullName, useUserStore } from '../store/users'

type Props = { activeKey: PageKey; onNavigate: (key: PageKey) => void }
type Filter = 'all' | 'high' | 'offline'

export default function MapPage({ activeKey, onNavigate }: Props) {
  const now = useNow(1000)
  const rows = useSensorRows(now)
  const lastTs = useLastUpdate()
  const users = useUserStore((s) => s.users)
  const { sensorId, setSensorId } = useUiStore()
  const [filter, setFilter] = useState<Filter>('all')
  const [q, setQ] = useState('')

  const high = rows.filter((r) => r.status === 'high').length
  const offline = rows.filter((r) => r.status === 'offline' || r.status === 'nodata').length
  const owner = (r: SensorRow) => {
    const u = users.find((x) => x.id === r.device.ownerId)
    return u ? fullName(u) : undefined
  }
  const query = q.trim().toLowerCase()
  const shown = rows.filter(
    (r) =>
      (filter === 'all' || (filter === 'high' ? r.status === 'high' : r.status === 'offline' || r.status === 'nodata')) &&
      (!query || r.device.name.toLowerCase().includes(query) || (owner(r) ?? '').toLowerCase().includes(query))
  )
  const selId = shown.some((r) => r.device.id === sensorId) ? sensorId : shown[0]?.device.id

  // A pin click selects; bring that row into view inside the list only (scrollIntoView would also move
  // the page, which on narrow screens scrolls the map out of sight).
  const rowEls = useRef(new Map<string, HTMLElement>())
  const listEl = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const box = listEl.current
    const el = selId ? rowEls.current.get(selId) : undefined
    if (!box || !el || box.scrollHeight <= box.clientHeight) return
    const top = el.offsetTop - box.offsetTop
    if (top < box.scrollTop) box.scrollTop = top
    else if (top + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top + el.offsetHeight - box.clientHeight
  }, [selId])

  return (
    <Page activeKey={activeKey} onNavigate={onNavigate} crumb="Map / Node Sensor">
      <div className="flex flex-col gap-5 p-6 lg:h-[calc(100vh-56px)]">
        <PageHeader title="Sensor map">
          <UpdatedPill lastTs={lastTs} now={now} />
        </PageHeader>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
          <div className="order-first lg:order-none lg:col-start-2 lg:row-start-1">
            <MapPanel
              rows={shown}
              selectedId={selId}
              onSelect={setSensorId}
              now={now}
              followSelected
              className="h-[52vh] min-h-[320px] lg:h-full"
            />
          </div>

          <div className="card flex min-h-0 flex-col overflow-hidden lg:col-start-1 lg:row-start-1">
            <div className="space-y-3 border-b border-line p-3">
              <Segmented<Filter>
                value={filter}
                onChange={setFilter}
                className="w-full [&>button]:flex-1"
                options={[
                  { value: 'all', label: <>All <Count n={rows.length} /></> },
                  { value: 'high', label: <>Above limit <Count n={high} tone={high ? 'warn' : undefined} /></> },
                  { value: 'offline', label: <>Offline <Count n={offline} tone={offline ? 'down' : undefined} /></> }
                ]}
              />
              <label className="flex h-8 items-center gap-2 rounded-lg border border-line-strong bg-card px-2.5 text-muted focus-within:ring-2 focus-within:ring-accent/25">
                <Icon name="search" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search sensor or owner"
                  className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-muted"
                />
              </label>
            </div>

            <div ref={listEl} className="relative min-h-0 flex-1 overflow-y-auto">
              {rows.length === 0 ? (
                <div className="py-12 text-center text-[13px] text-muted">No sensors yet</div>
              ) : shown.length === 0 ? (
                <div className="py-12 text-center text-[13px] text-muted">
                  {query ? `No sensor matches “${q}”` : filter === 'high' ? 'No sensor above limit' : 'No sensor offline'}
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {shown.map((r) => (
                    <SensorItem
                      key={r.device.id}
                      itemRef={(el) => (el ? rowEls.current.set(r.device.id, el) : rowEls.current.delete(r.device.id))}
                      row={r}
                      owner={owner(r)}
                      now={now}
                      selected={r.device.id === selId}
                      onSelect={() => setSensorId(r.device.id)}
                      onHistory={() => {
                        setSensorId(r.device.id)
                        onNavigate('history')
                      }}
                    />
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </Page>
  )
}

function Count({ n, tone }: { n: number; tone?: 'warn' | 'down' }) {
  return <span className={clsx('tabular-nums', tone === 'warn' ? 'font-medium text-warn-ink' : tone === 'down' ? 'font-medium text-down' : 'text-muted')}>{n}</span>
}

type ItemProps = {
  row: SensorRow
  owner?: string
  now: number
  selected: boolean
  onSelect: () => void
  onHistory: () => void
  itemRef: (el: HTMLLIElement | null) => void
}

function SensorItem({ row: r, owner, now, selected, onSelect, onHistory, itemRef }: ItemProps) {
  const m = r.latest?.metrics
  const stale = !isLive(r)
  return (
    <li ref={itemRef} className={clsx(selected && 'bg-accent/[.06]')}>
      <button onClick={onSelect} aria-expanded={selected} className={clsx('flex w-full items-center gap-3 px-4 py-3 text-left', !selected && 'hover:bg-soft/70')}>
        <span className={clsx('h-2 w-2 shrink-0 rounded-full', STATUS_BG[r.status])} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-ink">{r.device.name}</span>
          <span className="block truncate text-[12px] text-muted">{owner ?? '—'}</span>
        </span>
        <span className="text-right tabular-nums">
          <span className={clsx('block', r.status === 'high' ? 'font-medium text-warn-ink' : stale ? 'text-muted' : 'text-ink')}>
            {fmt(m?.salinity)} <span className="text-[12px] font-normal text-muted">PSU</span>
          </span>
          <span className={clsx('block text-[12px]', r.status === 'offline' ? 'font-medium text-down' : 'text-muted')}>
            {r.latest ? formatAgo(now - r.latest.ts) : '—'}
          </span>
        </span>
      </button>

      {selected && (
        <div className="space-y-3 px-4 pb-4">
          <div className="flex items-center justify-between gap-2">
            <StatusChip status={r.status} suffix={r.status === 'high' ? `limit ${SALINITY_LIMIT}` : undefined} />
            {typeof r.device.lat === 'number' && typeof r.device.lon === 'number' && (
              <span className="text-[12px] text-muted tabular-nums">
                {r.device.lat.toFixed(4)}, {r.device.lon.toFixed(4)}
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Metric label="Temp" value={fmt(m?.temperature)} unit="°C" stale={stale} />
            <Metric label="Humidity" value={fmt(m?.humidity)} unit="%" stale={stale} />
            <Metric label="Light" value={fmt(m?.light, 0)} unit="lux" stale={stale} />
          </div>
          <button
            onClick={onHistory}
            className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-card text-[13px] font-medium text-ink hover:bg-soft"
          >
            <Icon name="history" /> History
          </button>
        </div>
      )}
    </li>
  )
}

function Metric({ label, value, unit, stale }: { label: string; value: string; unit: string; stale: boolean }) {
  return (
    <div className="rounded-lg bg-card px-2.5 py-2 ring-1 ring-line">
      <div className="text-[12px] text-muted">{label}</div>
      <div className={clsx('tabular-nums', stale ? 'text-muted' : 'text-ink')}>
        {value} {value !== '—' && <span className="text-[12px] text-muted">{unit}</span>}
      </div>
    </div>
  )
}
