import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { STATUS_BG, STATUS_LABEL, STATUS_TOKEN, escapeHtml, fmt, formatAgo, tokenColor, type SensorRow } from '../lib/sensors'

type Props = {
  rows: SensorRow[]
  selectedId?: string
  onSelect: (id: string) => void
  now: number
  hidden?: boolean
  /** Outer card classes; sets the height (default 360 px). Never applied to the Leaflet div. */
  className?: string
  /** Pan to a sensor when it becomes selected (Map page). */
  followSelected?: boolean
}

function tipHtml(r: SensorRow, now: number) {
  const sal = r.latest?.metrics.salinity
  const seen = r.latest ? formatAgo(now - r.latest.ts) : '—'
  return `<div class="tip-name">${escapeHtml(r.device.name)}</div>
    <div class="tip-val">${fmt(sal)} <span>PSU</span></div>
    <div class="tip-sub">${STATUS_LABEL[r.status]} · ${seen}</div>`
}

export default function MapPanel({ rows, selectedId, onSelect, now, hidden, className = 'h-[360px]', followSelected }: Props) {
  const elRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markers = useRef(new Map<string, L.CircleMarker>())
  const fitted = useRef(false)
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  useEffect(() => {
    if (!elRef.current || mapRef.current) return
    const map = L.map(elRef.current, { center: [13.736, 100.523], zoom: 11, zoomControl: true })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map)
    mapRef.current = map
    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(elRef.current)
    const markerMap = markers.current
    return () => {
      ro.disconnect()
      map.remove()
      mapRef.current = null
      markerMap.clear()
      fitted.current = false
    }
  }, [])

  useEffect(() => {
    if (!hidden && mapRef.current) {
      requestAnimationFrame(() => mapRef.current?.invalidateSize())
    }
  }, [hidden])

  useEffect(() => {
    const map = mapRef.current
    if (!map || hidden) return
    const seen = new Set<string>()
    const pts: L.LatLngTuple[] = []
    for (const r of rows) {
      const { id, lat, lon } = r.device
      if (typeof lat !== 'number' || typeof lon !== 'number') continue
      seen.add(id)
      pts.push([lat, lon])
      const selected = id === selectedId
      const style: L.CircleMarkerOptions = {
        radius: selected ? 9 : 7,
        color: selected ? tokenColor('ink') : '#ffffff',
        weight: selected ? 3 : 2,
        fillColor: tokenColor(STATUS_TOKEN[r.status]),
        fillOpacity: 1
      }
      let m = markers.current.get(id)
      if (!m) {
        m = L.circleMarker([lat, lon], style)
          .bindTooltip('', { direction: 'top', offset: [0, -8], className: 'map-tip' })
          .on('click', () => onSelectRef.current(id))
          .addTo(map)
        markers.current.set(id, m)
      } else {
        m.setStyle(style)
        m.setRadius(style.radius as number)
      }
      if (selected) m.bringToFront()
      m.setTooltipContent(tipHtml(r, now))
    }
    for (const [id, m] of markers.current) {
      if (!seen.has(id)) {
        m.remove()
        markers.current.delete(id)
      }
    }
    if (!fitted.current && pts.length > 0) {
      map.fitBounds(L.latLngBounds(pts), { padding: [48, 48], maxZoom: 13 })
      fitted.current = true
    }
  }, [rows, selectedId, hidden, now])

  // Pan only when the selection changes, not on every live tick.
  const rowsRef = useRef(rows)
  rowsRef.current = rows
  useEffect(() => {
    const map = mapRef.current
    if (!followSelected || !map || !selectedId || !fitted.current) return
    const d = rowsRef.current.find((r) => r.device.id === selectedId)?.device
    if (typeof d?.lat === 'number' && typeof d?.lon === 'number') map.panTo([d.lat, d.lon], { animate: true })
  }, [selectedId, followSelected])

  return (
    <div className={`card relative overflow-hidden p-0 ${className}`}>
      {/* Leaflet adds its own classes to elRef's div; React must never rewrite that className,
          or leaflet-container is lost and Tailwind's img max-width collapses every tile. Toggle on a wrapper. */}
      <div className={`h-full w-full ${hidden ? 'pointer-events-none opacity-0' : ''}`}>
        <div ref={elRef} className="h-full w-full" />
      </div>
      {hidden && <div className="absolute inset-0 bg-soft" />}
      <div className="absolute bottom-3 left-3 z-[500] flex gap-3 rounded-lg bg-card/90 px-2.5 py-1.5 text-[12px] text-ink-2 shadow-card">
        {(['ok', 'high', 'offline'] as const).map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${STATUS_BG[s]}`} />
            {STATUS_LABEL[s]}
          </span>
        ))}
      </div>
    </div>
  )
}
