import type { ReactNode } from 'react'
import Sidebar, { type PageKey } from './Sidebar'
import TopBar from './TopBar'

type Props = {
  activeKey: PageKey
  onNavigate: (key: PageKey) => void
  /** Breadcrumb, "Section / Page". */
  crumb: string
  children: ReactNode
}

/** Sidebar + top bar + content column, shared by every page. */
export default function Page({ activeKey, onNavigate, crumb, children }: Props) {
  return (
    <div className="flex bg-page">
      <Sidebar activeKey={activeKey} onSelect={onNavigate} />
      <div className="min-h-screen min-w-0 flex-1">
        <TopBar title={crumb} onUserClick={() => onNavigate('overview')} />
        {children}
      </div>
    </div>
  )
}

/** Page title row: title left, toolbar right. */
export function PageHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-lg font-semibold">{title}</h1>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  )
}
