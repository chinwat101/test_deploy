import { useEffect, useMemo, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import Sidebar from '../components/Sidebar'
import TopBar from '../components/TopBar'
import { useTelemetryStore } from '../store/telemetry'

type Props = {
  activeKey: 'dashboard' | 'map' | 'history' | 'overview' | 'register'
  onNavigate: (key: 'dashboard' | 'map' | 'history' | 'overview' | 'register') => void
}

export default function MapPage({ activeKey, onNavigate }: Props) {
  const mapRef = useRef<HTMLDivElement | null>(null)
  const mapInstance = useRef<L.Map | null>(null)
  const markerLayer = useRef<L.LayerGroup | null>(null)
  const { devices, series } = useTelemetryStore()
  const latestByDevice = useMemo(() => {
    const map = new Map<string, { ts: number; metrics: Record<string, number> }>()
    series.forEach((t) => {
      const prev = map.get(t.deviceId)
      if (!prev || t.ts > prev.ts) {
        map.set(t.deviceId, { ts: t.ts, metrics: t.metrics })
      }
    })
    return map
  }, [series])

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return
    const map = L.map(mapRef.current, {
      center: [13.736, 100.523],
      zoom: 11,
      zoomControl: true
    })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(map)
    markerLayer.current = L.layerGroup().addTo(map)
    map.whenReady(() => {
      map.invalidateSize()
      setTimeout(() => map.invalidateSize(), 200)
    })
    mapInstance.current = map
    return () => {
      map.remove()
      mapInstance.current = null
    }
  }, [])

  useEffect(() => {
    if (!mapRef.current) return
    const el = mapRef.current
    const ro = new ResizeObserver(() => {
      mapInstance.current?.invalidateSize()
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!mapInstance.current || !markerLayer.current) return
    markerLayer.current.clearLayers()
    devices
      .filter((d) => typeof d.lat === 'number' && typeof d.lon === 'number')
      .forEach((d) => {
        const telemetry = latestByDevice.get(d.id)
        const sal = telemetry?.metrics?.salinity
        const temp = telemetry?.metrics?.temperature
        const hum = telemetry?.metrics?.humidity
        const lastTime = telemetry ? new Date(telemetry.ts).toLocaleTimeString() : '—'
        const tooltip = `
          <div style="min-width:170px">
            <div style="font-weight:600;margin-bottom:4px">${d.name}</div>
            <div>Temp: ${typeof temp === 'number' ? temp.toFixed(1) : '—'} °C</div>
            <div>Humidity: ${typeof hum === 'number' ? hum.toFixed(1) : '—'} %</div>
            <div>Salinity: ${typeof sal === 'number' ? sal.toFixed(1) : '—'} PSU</div>
            <div>Status: ${d.status === 'online' ? 'ONLINE' : 'OFFLINE'}</div>
            <div>Time: ${lastTime}</div>
          </div>
        `
        L.circleMarker([d.lat as number, d.lon as number], {
          radius: 6,
          color: '#2563eb',
          weight: 2,
          fillColor: '#2563eb',
          fillOpacity: 1
        })
          .bindTooltip(tooltip, { direction: 'top', offset: [0, -8], opacity: 0.95, sticky: true })
          .addTo(markerLayer.current as L.LayerGroup)
      })
  }, [devices, latestByDevice])

  return (
    <div className="flex bg-gray-50">
      <Sidebar activeKey={activeKey} onSelect={onNavigate} />
      <div className="flex-1 min-h-screen">
        <TopBar title="Map / Node Sensor" />
        <div className="p-6">
          <div className="card p-0 overflow-hidden h-[calc(100vh-160px)]">
            <div ref={mapRef} className="h-full w-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
