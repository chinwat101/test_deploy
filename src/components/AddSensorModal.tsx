import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

type Props = {
  open: boolean
  onClose: () => void
  onSave: (payload: {
    deviceName: string
    ownerName: string
    ownerLastName: string
    lat: number
    lon: number
  }) => void
}

type Step = 'pin' | 'form'

export default function AddSensorModal({ open, onClose, onSave }: Props) {
  const mapRef = useRef<HTMLDivElement | null>(null)
  const mapInstance = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const [step, setStep] = useState<Step>('pin')
  const [latLng, setLatLng] = useState<L.LatLng | null>(null)
  const [ownerName, setOwnerName] = useState('')
  const [ownerLastName, setOwnerLastName] = useState('')
  const [deviceName, setDeviceName] = useState('')

  useEffect(() => {
    if (!open) return
    if (mapInstance.current || !mapRef.current) return
    const map = L.map(mapRef.current, {
      center: [13.736, 100.523],
      zoom: 11,
      zoomControl: true
    })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(map)
    map.whenReady(() => {
      map.invalidateSize()
      setTimeout(() => map.invalidateSize(), 200)
    })
    map.on('click', (e) => {
      const next = e.latlng
      setLatLng(next)
      if (!markerRef.current) {
        markerRef.current = L.marker(next).addTo(map)
      } else {
        markerRef.current.setLatLng(next)
      }
      setStep('form')
      map.panTo(next)
      requestAnimationFrame(() => map.invalidateSize())
    })
    mapInstance.current = map
  }, [open])

  useEffect(() => {
    if (!open || !mapRef.current) return
    const el = mapRef.current
    const ro = new ResizeObserver(() => {
      mapInstance.current?.invalidateSize()
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [open])

  useEffect(() => {
    if (!open) {
      if (mapInstance.current) {
        mapInstance.current.remove()
        mapInstance.current = null
      }
      setStep('pin')
      setLatLng(null)
      if (markerRef.current) {
        markerRef.current.remove()
        markerRef.current = null
      }
      setOwnerName('')
      setOwnerLastName('')
      setDeviceName('')
    }
  }, [open])

  useEffect(() => {
    if (open && mapInstance.current) {
      requestAnimationFrame(() => mapInstance.current?.invalidateSize())
      setTimeout(() => mapInstance.current?.invalidateSize(), 200)
      setTimeout(() => mapInstance.current?.invalidateSize(), 600)
    }
  }, [open, step])

  const coords = useMemo(() => {
    if (!latLng) return { x: '', y: '' }
    return { x: latLng.lng.toFixed(6), y: latLng.lat.toFixed(6) }
  }, [latLng])

  if (!open) return null

  const handleSave = () => {
    if (!latLng) return
    onSave({
      deviceName,
      ownerName,
      ownerLastName,
      lat: latLng.lat,
      lon: latLng.lng
    })
    onClose()
  }

  const isForm = step === 'form'
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4">
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-card overflow-hidden">
        <div className="flex items-center justify-between px-5 h-14 border-b">
          <div className="text-sm font-semibold">
            {step === 'pin' ? 'ปักหมุดตำแหน่งเซนเซอร์' : 'กรอกข้อมูลเซนเซอร์'}
          </div>
          <button className="h-9 px-4 rounded-lg border" onClick={onClose}>
            ปิด
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!isForm && <div className="text-sm text-gray-600">คลิกบนแผนที่เพื่อปักหมุด</div>}
          <div className="h-[420px] rounded-xl overflow-hidden border">
            <div ref={mapRef} className={`h-full w-full ${isForm ? 'pointer-events-none' : ''}`} />
          </div>
          {isForm && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-gray-500 mb-1">ชื่อรหัสอุปกรณ์</div>
                  <input
                    className="w-full h-11 px-3 rounded-lg border bg-gray-50"
                    value={deviceName}
                    onChange={(e) => setDeviceName(e.target.value)}
                    placeholder="ระบบจะกำหนดให้ภายหลัง"
                  />
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">ชื่อ</div>
                  <input
                    className="w-full h-11 px-3 rounded-lg border"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                  />
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">นามสกุล</div>
                  <input
                    className="w-full h-11 px-3 rounded-lg border"
                    value={ownerLastName}
                    onChange={(e) => setOwnerLastName(e.target.value)}
                  />
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">แกน X</div>
                  <input className="w-full h-11 px-3 rounded-lg border bg-gray-50" value={coords.x} readOnly />
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">แกน Y</div>
                  <input className="w-full h-11 px-3 rounded-lg border bg-gray-50" value={coords.y} readOnly />
                </div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <button className="h-10 px-4 rounded-lg border" onClick={() => setStep('pin')}>
                  กลับไปปักหมุด
                </button>
                <button
                  className="h-10 px-5 rounded-lg bg-brand-500 text-white disabled:opacity-60"
                  onClick={handleSave}
                  disabled={!latLng}
                >
                  บันทึก
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
