import { useEffect, useState } from 'react'
import Dashboard from './pages/Dashboard'
import MapPage from './pages/MapPage'
import HistoryPage from './pages/HistoryPage'
import OverviewPage from './pages/OverviewPage'
import RegisterPage from './pages/RegisterPage'
import type { PageKey } from './components/Sidebar'
import { startMock } from './mock'

export default function App() {
  const [page, setPage] = useState<PageKey>('dashboard')
  // One data feed for the whole app, so every page sees the same sensors and history.
  useEffect(() => startMock(), [])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])

  if (page === 'map') return <MapPage activeKey={page} onNavigate={setPage} />
  if (page === 'history') return <HistoryPage activeKey={page} onNavigate={setPage} />
  if (page === 'overview') return <OverviewPage activeKey={page} onNavigate={setPage} />
  if (page === 'register') return <RegisterPage activeKey={page} onNavigate={setPage} />
  return <Dashboard activeKey={page} onNavigate={setPage} />
}
