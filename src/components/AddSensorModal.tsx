/*
 * Add sensor: pick a spot on the map, fill the owner details, save.
 * One screen, no steps: the map stays live, so clicking elsewhere moves the pin.
 * Layout: phone = full-screen sheet (map on top, form below, footer pinned);
 *         md+    = dialog with the map left and the form right.
 */
import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import Icon from './Icon'
import Field, { inputCls } from './Field'
import { tokenColor } from '../lib/sensors'

type Props = {
  open: boolean
  onClose: () => void
  onSave: (payload: { deviceName: string; ownerName: string; ownerLastName: string; lat: number; lon: number }) => void
}

export default function AddSensorModal({ open, onClose, onSave }: Props) {
  const mapEl = useRef<HTMLDivElement | null>(null)
  const [pos, setPos] = useState<{ lat: number; lon: number } | null>(null)
  const [ownerName, setOwnerName] = useState('')
  const [ownerLastName, setOwnerLastName] = useState('')
  const [deviceName, setDeviceName] = useState('')
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  // Map lives exactly as long as the dialog is open.
  useEffect(() => {
    if (!open || !mapEl.current) return
    const el = mapEl.current
    const map = L.map(el, { center: [13.736, 100.523], zoom: 11, zoomControl: true })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map)
    // circleMarker: no image assets, so nothing can fail to load under Vite.
    let marker: L.CircleMarker | null = null
    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng
      if (!marker) {
        marker = L.circleMarker(e.latlng, {
          radius: 9,
          color: '#ffffff',
          weight: 3,
          fillColor: tokenColor('accent'),
          fillOpacity: 1
        }).addTo(map)
      } else marker.setLatLng(e.latlng)
      setPos({ lat, lon: lng })
    })
    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(el)
    return () => {
      ro.disconnect()
      map.remove()
    }
  }, [open])

  // Reset the form on close; Esc closes; lock page scroll while open.
  useEffect(() => {
    if (!open) {
      setPos(null)
      setOwnerName('')
      setOwnerLastName('')
      setDeviceName('')
      return
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  if (!open) return null

  const handleSave = () => {
    if (!pos) return
    onSave({ deviceName: deviceName.trim(), ownerName: ownerName.trim(), ownerLastName: ownerLastName.trim(), lat: pos.lat, lon: pos.lon })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-stretch justify-center bg-black/40 sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-sensor-title"
        className="flex h-[100dvh] w-full flex-col overflow-hidden bg-card sm:h-auto sm:max-h-[calc(100dvh-3rem)] sm:max-w-5xl sm:rounded-xl sm:shadow-pop"
      >
        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line px-4 sm:px-5">
          <div id="add-sensor-title" className="font-medium">
            เพิ่มเซนเซอร์
          </div>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-ink-2 hover:bg-soft" aria-label="ปิด">
            <Icon name="x" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
          <div className="relative h-[42dvh] min-h-[240px] shrink-0 md:h-auto md:min-h-[480px] md:flex-1">
            <div ref={mapEl} className="absolute inset-0" />
            <div className="pointer-events-none absolute left-1/2 top-3 z-[500] -translate-x-1/2 whitespace-nowrap rounded-full bg-tip/90 px-3 py-1.5 text-[12px] text-white shadow-pop">
              {pos ? 'คลิกจุดอื่นเพื่อย้ายหมุด' : 'คลิกบนแผนที่เพื่อปักหมุด'}
            </div>
          </div>

          <div className="space-y-4 border-line p-4 sm:p-5 md:w-[340px] md:shrink-0 md:overflow-y-auto md:border-l">
            <Field label="ตำแหน่ง">
              <div
                className={`flex h-10 items-center gap-2 rounded-lg px-3 tabular-nums ${pos ? 'bg-accent/[.06] text-ink ring-1 ring-accent/20' : 'bg-soft text-muted'}`}
              >
                <span className={pos ? 'text-accent' : ''}>
                  <Icon name="pin" />
                </span>
                {pos ? `${pos.lat.toFixed(6)}, ${pos.lon.toFixed(6)}` : 'ยังไม่ได้ปักหมุด'}
              </div>
            </Field>
            <Field label="ชื่ออุปกรณ์" hint="ไม่บังคับ">
              <input className={inputCls} value={deviceName} onChange={(e) => setDeviceName(e.target.value)} placeholder="ระบบจะตั้งให้ถ้าเว้นว่าง" />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              <Field label="ชื่อเจ้าของ">
                <input className={inputCls} value={ownerName} onChange={(e) => setOwnerName(e.target.value)} autoComplete="given-name" />
              </Field>
              <Field label="นามสกุล">
                <input className={inputCls} value={ownerLastName} onChange={(e) => setOwnerLastName(e.target.value)} autoComplete="family-name" />
              </Field>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line bg-card px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
          <button onClick={onClose} className="h-10 rounded-lg px-4 text-ink-2 hover:bg-soft">
            ยกเลิก
          </button>
          <button
            onClick={handleSave}
            disabled={!pos}
            className="h-10 rounded-lg bg-accent px-5 font-medium text-white hover:bg-accent/90 disabled:cursor-not-allowed disabled:bg-line-strong disabled:text-muted"
          >
            บันทึก
          </button>
        </div>
      </div>
    </div>
  )
}
