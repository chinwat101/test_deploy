import { useState } from 'react'
import { clsx } from 'clsx'
import { STATUS_BG, fmt, formatAgo, isLive, type SensorRow } from '../lib/sensors'
import StatusChip from './StatusChip'
import Icon from './Icon'

type Props = {
  rows: SensorRow[]
  selectedId?: string
  onSelect: (id: string) => void
  /** Shows the Add button in the empty state. */
  onAdd?: () => void
  title?: string
  now: number
}

export default function SensorTable({ rows, selectedId, onSelect, onAdd, now, title = 'Sensors' }: Props) {
  const [q, setQ] = useState('')
  const query = q.trim().toLowerCase()
  const shown = query ? rows.filter((r) => r.device.name.toLowerCase().includes(query)) : rows

  return (
    <div className="card overflow-hidden">
      <div className="flex h-14 items-center justify-between gap-3 border-b border-line px-4">
        <div className="flex items-baseline gap-2">
          <span className="font-medium">{title}</span>
          <span className="text-[13px] text-muted tabular-nums">{rows.length}</span>
        </div>
        <label className="flex h-8 w-60 max-w-[55%] items-center gap-2 rounded-lg border border-line-strong bg-card px-2.5 text-muted focus-within:ring-2 focus-within:ring-accent/25">
          <Icon name="search" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search sensors"
            className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-muted"
          />
        </label>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="text-ink-2">No sensors yet</div>
          {onAdd && (
            <button onClick={onAdd} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent px-3 text-[13px] font-medium text-white">
              <Icon name="plus" /> Add sensor
            </button>
          )}
        </div>
      ) : shown.length === 0 ? (
        <div className="py-10 text-center text-[13px] text-muted">No sensor matches “{q}”</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-[13px] tabular-nums">
            <thead>
              <tr className="border-b border-line text-left text-muted [&>th]:h-9 [&>th]:px-4 [&>th]:font-normal">
                <th>Sensor</th>
                <th>Status</th>
                <th className="text-right">Salinity PSU</th>
                <th className="text-right">Temp °C</th>
                <th className="text-right">Humidity %</th>
                <th className="text-right">Light lux</th>
                <th className="text-right">Last seen</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => {
                const m = r.latest?.metrics
                const selected = r.device.id === selectedId
                const stale = !isLive(r)
                return (
                  <tr
                    key={r.device.id}
                    tabIndex={0}
                    onClick={() => onSelect(r.device.id)}
                    onKeyDown={(e) => e.key === 'Enter' && onSelect(r.device.id)}
                    className={clsx(
                      'cursor-pointer border-b border-line outline-none last:border-0 focus-visible:bg-soft [&>td]:h-11 [&>td]:px-4',
                      selected ? 'bg-accent/[.06]' : 'hover:bg-soft/70'
                    )}
                  >
                    <td>
                      <span className="flex items-center gap-2">
                        <span className={clsx('h-2 w-2 shrink-0 rounded-full', STATUS_BG[r.status])} />
                        <span className="font-medium text-ink">{r.device.name}</span>
                      </span>
                    </td>
                    <td>
                      <StatusChip status={r.status} />
                    </td>
                    <td className={clsx('text-right', r.status === 'high' ? 'font-medium text-warn-ink' : stale && 'text-muted')}>{fmt(m?.salinity)}</td>
                    <td className={clsx('text-right', stale && 'text-muted')}>{fmt(m?.temperature)}</td>
                    <td className={clsx('text-right', stale && 'text-muted')}>{fmt(m?.humidity)}</td>
                    <td className={clsx('text-right', stale && 'text-muted')}>{fmt(m?.light, 0)}</td>
                    <td className={clsx('text-right', r.status === 'offline' ? 'font-medium text-down' : 'text-muted')}>
                      {r.latest ? formatAgo(now - r.latest.ts) : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
