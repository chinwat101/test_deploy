import Sidebar from '../components/Sidebar'
import TopBar from '../components/TopBar'
import StatCard from '../components/StatCard'

type Props = {
  activeKey: 'dashboard' | 'map' | 'history' | 'overview' | 'register'
  onNavigate: (key: 'dashboard' | 'map' | 'history' | 'overview' | 'register') => void
}

export default function OverviewPage({ activeKey, onNavigate }: Props) {
  return (
    <div className="flex bg-gray-50">
      <Sidebar activeKey={activeKey} onSelect={onNavigate} />
      <div className="flex-1 min-h-screen">
        <TopBar title="Overview / User" />
        <div className="p-6 space-y-6">
          <div className="card p-4">
            <div className="text-sm font-medium mb-4">User Information</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard title="ชื่อ-นามสกุล" value="xxxx" delta="" />
              <StatCard title="วันที่สมัครสมาชิก" value="xxxx" delta="" />
              <StatCard title="วันที่ออนไลน์ล่าสุด" value="xxxx" delta="" />
              <StatCard title="จำนวน sensor ที่ลงทะเบียน" value="xxxx" delta="" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
