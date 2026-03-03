import Sidebar from '../components/Sidebar'
import TopBar from '../components/TopBar'
import logo from '../assets/images.png'

type Props = {
  activeKey: 'dashboard' | 'map' | 'history' | 'overview' | 'register'
  onNavigate: (key: 'dashboard' | 'map' | 'history' | 'overview' | 'register') => void
}

export default function RegisterPage({ activeKey, onNavigate }: Props) {
  return (
    <div className="flex bg-gray-50">
      <Sidebar activeKey={activeKey} onSelect={onNavigate} />
      <div className="flex-1 min-h-screen">
        <TopBar title="Register / Member" />
        <div className="p-6 flex justify-center">
          <div className="w-full max-w-2xl">
            <div className="card p-6">
              <div className="flex flex-col items-center gap-3 mb-6">
                <img src={logo} alt="Logo" className="h-16 w-24 object-contain" />
                <div className="text-lg font-semibold">สมัครสมาชิก</div>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-sm text-gray-600">ชื่อ</div>
                  <input className="w-full h-12 rounded-lg border px-4 focus:outline-none" />
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-gray-600">นามสกุล</div>
                  <input className="w-full h-12 rounded-lg border px-4 focus:outline-none" />
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-gray-600">E-mail</div>
                  <input className="w-full h-12 rounded-lg border px-4 focus:outline-none" />
                </div>
                <div className="pt-2 flex justify-center">
                  <button className="h-11 px-12 rounded-full bg-blue-500 text-white">ตกลง</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
