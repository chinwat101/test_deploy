import { clsx } from 'clsx'
import logo from '../assets/images.png'

const NavItem = ({ label, active, onClick }: { label: string; active?: boolean; onClick?: () => void }) => (
  <div
    onClick={onClick}
    className={clsx('flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer', active ? 'bg-gray-100 font-medium' : 'hover:bg-gray-50')}
  >
    <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-gray-200">⋯</span>
    <span className="text-sm">{label}</span>
  </div>
)

type Props = {
  activeKey: 'dashboard' | 'map' | 'history' | 'overview' | 'register'
  onSelect: (key: 'dashboard' | 'map' | 'history' | 'overview' | 'register') => void
}

export default function Sidebar({ activeKey, onSelect }: Props) {
  const items: { key: Props['activeKey']; label: string }[] = [
    { key: 'dashboard', label: 'Home' },
    { key: 'map', label: 'Map' },
    { key: 'history', label: 'History' },
    { key: 'overview', label: 'Overview' }
  ]
  return (
    <aside className="w-56 border-r h-screen sticky top-0 p-4 space-y-4 bg-white">
      <div className="flex items-center justify-center px-2 h-20">
        <img src={logo} alt="Logo" className="h-24 w-32  object-contain" />
       
      </div>
      <div className="text-xs text-gray-400 uppercase px-2">Main Menu</div>
      <nav className="space-y-1">
        {items.map((item) => (
          <NavItem key={item.key} label={item.label} active={activeKey === item.key} onClick={() => onSelect(item.key)} />
        ))}
      </nav>
    </aside>
  )
}
