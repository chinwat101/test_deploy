import { clsx } from 'clsx'
import logo from '../assets/images.png'
import Icon, { type IconName } from './Icon'

export type PageKey = 'dashboard' | 'map' | 'history' | 'overview' | 'register'
type Key = PageKey

type Props = {
  activeKey: Key
  onSelect: (key: Key) => void
}

const items: { key: Key; label: string; icon: IconName }[] = [
  { key: 'dashboard', label: 'Home', icon: 'home' },
  { key: 'map', label: 'Map', icon: 'map' },
  { key: 'history', label: 'History', icon: 'history' },
  { key: 'overview', label: 'Overview', icon: 'user' }
]

export default function Sidebar({ activeKey, onSelect }: Props) {
  return (
    <aside className="sticky top-0 flex h-screen w-16 shrink-0 flex-col gap-4 border-r border-line bg-card p-3 lg:w-56 lg:p-4">
      <div className="flex h-14 items-center justify-center lg:h-16">
        <img src={logo} alt="Logo" className="h-10 w-12 object-contain lg:h-14 lg:w-28" />
      </div>
      <div className="hidden px-2 text-[12px] text-muted lg:block">Main menu</div>
      <nav className="space-y-1">
        {items.map((item) => {
          const active = activeKey === item.key
          return (
            <button
              key={item.key}
              title={item.label}
              onClick={() => onSelect(item.key)}
              className={clsx(
                'flex h-9 w-full items-center justify-center gap-3 rounded-lg px-3 text-left lg:justify-start',
                active ? 'bg-accent/[.08] font-medium text-ink ring-1 ring-accent/20' : 'text-ink-2 hover:bg-soft'
              )}
            >
              <span className={active ? 'text-accent' : 'text-muted'}>
                <Icon name={item.icon} />
              </span>
              <span className="hidden lg:inline">{item.label}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
