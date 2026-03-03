import Sidebar from '../components/Sidebar'
import TopBar from '../components/TopBar'

type Props = {
  activeKey: 'dashboard' | 'map' | 'history' | 'overview' | 'register'
  onNavigate: (key: 'dashboard' | 'map' | 'history' | 'overview' | 'register') => void
}

export default function HistoryPage({ activeKey, onNavigate }: Props) {
  type Row = {
    ts: string
    sal: number
    temp: number
    hum: number
  }
  type Option = {
    value: string
    label: string
  }
  const deviceOptions: Option[] = [
    { value: 'node-1', label: 'Sensor Node 1' },
    { value: 'node-2', label: 'Sensor Node 2' },
    { value: 'node-3', label: 'Sensor Node 3' }
  ]
  const farmerOptions: Option[] = [
    { value: 'farmer-a', label: 'เกษตรกร A' },
    { value: 'farmer-b', label: 'เกษตรกร B' },
    { value: 'farmer-c', label: 'เกษตรกร C' }
  ]
  const rows: Row[] = [
    { ts: '2026-02-27 10:05:05', sal: 90.2, temp: 29.8, hum: 69.1 },
    { ts: '2026-02-27 10:04:20', sal: 89.4, temp: 29.7, hum: 68.6 },
    { ts: '2026-02-27 10:03:35', sal: 90.1, temp: 29.6, hum: 69.0 },
    { ts: '2026-02-27 10:02:50', sal: 88.9, temp: 29.4, hum: 68.2 },
    { ts: '2026-02-27 10:02:05', sal: 89.6, temp: 29.5, hum: 68.7 },
    { ts: '2026-02-27 10:01:20', sal: 90.3, temp: 29.8, hum: 69.4 },
    { ts: '2026-02-27 10:00:35', sal: 89.8, temp: 29.6, hum: 68.9 },
    { ts: '2026-02-27 09:59:50', sal: 89.2, temp: 29.3, hum: 68.4 }
  ]
  const svgWidth = 560
  const svgHeight = 180
  const pad = 20
  const salValues = rows.map((r) => r.sal)
  const minSal = Math.min(...salValues)
  const maxSal = Math.max(...salValues)
  const rangeSal = Math.max(1, maxSal - minSal)
  const points = rows
    .map((r, i) => {
      const x = pad + (i / (rows.length - 1)) * (svgWidth - pad * 2)
      const y = svgHeight - pad - ((r.sal - minSal) / rangeSal) * (svgHeight - pad * 2)
      return `${x},${y}`
    })
    .join(' ')
  return (
    <div className="flex bg-gray-50">
      <Sidebar activeKey={activeKey} onSelect={onNavigate} />
      <div className="flex-1 min-h-screen">
        <TopBar title="History / Measurement" />
        <div className="p-6 space-y-6">
          <div className="card p-4">
            <div className="text-sm font-medium mb-4">Measurement History</div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 space-y-4">
                <div className="rounded-xl border bg-white p-4">
                  <div className="text-xs text-gray-500 mb-3">SVG Trend (Salinity)</div>
                  <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-44">
                    <defs>
                      <linearGradient id="salinity-area" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.05" />
                      </linearGradient>
                    </defs>
                    <polyline fill="none" stroke="#2563eb" strokeWidth="2.5" points={points} />
                    <polygon
                      fill="url(#salinity-area)"
                      points={`${pad},${svgHeight - pad} ${points} ${svgWidth - pad},${svgHeight - pad}`}
                    />
                  </svg>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-xs text-gray-500">เลือกอุปกรณ์</div>
                    <select className="h-10 w-full rounded-lg border bg-white px-3 text-sm">
                      {deviceOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs text-gray-500">ค้นหาเกษตรกร</div>
                    <select className="h-10 w-full rounded-lg border bg-white px-3 text-sm">
                      {farmerOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs text-gray-500">วันที่เริ่มต้น</div>
                    <input type="date" className="h-10 w-full rounded-lg border bg-white px-3 text-sm" />
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs text-gray-500">วันที่สิ้นสุด</div>
                    <input type="date" className="h-10 w-full rounded-lg border bg-white px-3 text-sm" />
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="rounded-xl border bg-white overflow-hidden">
                  <div className="px-4 py-2 text-xs text-gray-500 border-b">CSV Preview</div>
                  <div className="grid grid-cols-4 text-xs text-gray-500 px-4 py-2 border-b bg-gray-50">
                    <div>timestamp</div>
                    <div>salinity</div>
                    <div>temp</div>
                    <div>humidity</div>
                  </div>
                  <div className="divide-y">
                    {rows.map((r) => (
                      <div key={r.ts} className="grid grid-cols-4 text-xs px-4 py-2">
                        <div className="text-gray-600">{r.ts}</div>
                        <div>{r.sal.toFixed(2)}</div>
                        <div>{r.temp.toFixed(1)}</div>
                        <div>{r.hum.toFixed(1)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
