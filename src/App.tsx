import { useEffect, useState } from 'react'
import Dashboard from './pages/Dashboard'
import MapPage from './pages/MapPage'
import HistoryPage from './pages/HistoryPage'
import OverviewPage from './pages/OverviewPage'
import RegisterPage from './pages/RegisterPage'
import type { PageKey } from './components/Sidebar'
import { startMock } from './mock'

// Anything but 'live' (including unset) means mock, so a fresh clone runs without a .env.
const DATA_SOURCE = import.meta.env.VITE_DATA_SOURCE === 'live' ? 'live' : 'mock'

export default function App() {
  const [page, setPage] = useState<PageKey>('dashboard')
  // One data feed for the whole app, so every page sees the same sensors and history.
  // 'live' leaves the store empty until the backend feed exists (plan.md, phase 4).
  useEffect(() => (DATA_SOURCE === 'mock' ? startMock() : undefined), [])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])

  if (page === 'map') return <MapPage activeKey={page} onNavigate={setPage} />
  if (page === 'history') return <HistoryPage activeKey={page} onNavigate={setPage} />
  if (page === 'overview') return <OverviewPage activeKey={page} onNavigate={setPage} />
  if (page === 'register') return <RegisterPage activeKey={page} onNavigate={setPage} />
  return <Dashboard activeKey={page} onNavigate={setPage} />
}
