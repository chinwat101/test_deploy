import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useTelemetryStore } from '../store/telemetry'

export default function MapPanel({ hidden }: { hidden?: boolean }) {
  const mapRef = useRef<HTMLDivElement | null>(null)
  const mapInstance = useRef<L.Map | null>(null)
  const markerLayer = useRef<L.LayerGroup | null>(null)
  const { devices } = useTelemetryStore()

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
    mapInstance.current = map
    return () => {
      map.remove()
      mapInstance.current = null
    }
  }, [])
  useEffect(() => {
    if (!hidden && mapInstance.current) {
      requestAnimationFrame(() => mapInstance.current?.invalidateSize())
      setTimeout(() => mapInstance.current?.invalidateSize(), 200)
    }
  }, [hidden])
  useEffect(() => {
    if (!mapInstance.current || !markerLayer.current || hidden) return
    markerLayer.current.clearLayers()
    devices
      .filter((d) => typeof d.lat === 'number' && typeof d.lon === 'number')
      .forEach((d) => {
        L.circleMarker([d.lat as number, d.lon as number], {
          radius: 6,
          color: '#f97316',
          weight: 2,
          fillColor: '#f97316',
          fillOpacity: 1
        }).addTo(markerLayer.current as L.LayerGroup)
      })
  }, [devices, hidden])
  return (
    <div className="card p-0 overflow-hidden relative h-[360px]">
      <div ref={mapRef} className={`h-full w-full ${hidden ? 'opacity-0 pointer-events-none' : ''}`} />
      {hidden && <div className="absolute inset-0 bg-gray-100" />}
    </div>
  )
}
