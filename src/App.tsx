import { useState } from 'react'
import Dashboard from './pages/Dashboard'
import MapPage from './pages/MapPage'
import HistoryPage from './pages/HistoryPage'
import OverviewPage from './pages/OverviewPage'
import RegisterPage from './pages/RegisterPage'

export default function App() {
  const [page, setPage] = useState<'dashboard' | 'map' | 'history' | 'overview' | 'register'>('dashboard')
  if (page === 'map') {
    return <MapPage activeKey={page} onNavigate={setPage} />
  }
  if (page === 'history') {
    return <HistoryPage activeKey={page} onNavigate={setPage} />
  }
  if (page === 'overview') {
    return <OverviewPage activeKey={page} onNavigate={setPage} />
  }
  if (page === 'register') {
    return <RegisterPage activeKey={page} onNavigate={setPage} />
  }
  return <Dashboard activeKey={page} onNavigate={setPage} />
}
