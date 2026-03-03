import Sidebar from '../components/Sidebar'
import TopBar from '../components/TopBar'
import SearchRow from '../components/SearchRow'
import StatCard from '../components/StatCard'
import MapPanel from '../components/MapPanel'
import LineChart from '../components/LineChart'
import ActivityList from '../components/ActivityList'
import { useEffect, useState } from 'react'
import { startMock } from '../mock'
import { useTelemetryStore } from '../store/telemetry'
import AddSensorModal from '../components/AddSensorModal'

type Props = {
  activeKey: 'dashboard' | 'map' | 'history' | 'overview' | 'register'
  onNavigate: (key: 'dashboard' | 'map' | 'history' | 'overview' | 'register') => void
}

export default function Dashboard({ activeKey, onNavigate }: Props) {
  const { series, addDevice } = useTelemetryStore()
  const [openAdd, setOpenAdd] = useState(false)
  useEffect(() => {
    const stop = startMock()
    return () => {
      stop()
    }
  }, [])
  const latest = series.slice(-1)[0]
  return (
    <div className="flex bg-gray-50">
      <Sidebar activeKey={activeKey} onSelect={onNavigate} />
      <div className="flex-1 min-h-screen">
        <TopBar title="Home / Dashboard" onUserClick={() => onNavigate('register')} />
        <div className="p-6 space-y-6">
          <SearchRow onAdd={() => setOpenAdd(true)} />
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatCard title="Time" value={latest ? new Date(latest.ts).toLocaleTimeString() : '—'} delta="" />
            <StatCard title="Salinity" value={latest ? Math.round((latest.metrics['salinity'] ?? 0) * 10) / 10 : '—'} delta="" />
            <StatCard title="Temp" value={latest ? Math.round((latest.metrics['temperature'] ?? 0) * 10) / 10 : '—'} delta="" />
            <StatCard title="Humidity" value={latest ? Math.round((latest.metrics['humidity'] ?? 0) * 10) / 10 : '—'} delta="" />
            <StatCard title="Light" value={latest ? Math.round((latest.metrics['light'] ?? 0) * 10) / 10 : '—'} delta="" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MapPanel hidden={openAdd} />
            <LineChart />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ActivityList title="Activities" />
            <ActivityList title="Activities" />
          </div>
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
