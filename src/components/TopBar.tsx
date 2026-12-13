import Icon from './Icon'

export default function TopBar({ title, onUserClick }: { title?: string; onUserClick?: () => void }) {
  const parts = (title ?? 'Overview / Soil Salinity and Environmental Monitoring').split(' / ')
  return (
    <div className="flex h-14 items-center justify-between border-b border-line bg-card px-6">
      <div className="truncate text-[13px] text-muted">
        {parts.map((p, i) => (
          <span key={i}>
            {i > 0 && <span className="px-1.5 text-line-strong">/</span>}
            <span className={i === parts.length - 1 ? 'text-ink' : ''}>{p}</span>
          </span>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button className="grid h-8 w-8 place-items-center rounded-lg text-ink-2 hover:bg-soft" title="Settings">
          <Icon name="settings" />
        </button>
        <button
          className="grid h-8 w-8 place-items-center rounded-full bg-accent/10 text-[13px] font-medium text-accent hover:bg-accent/15"
          onClick={onUserClick}
          title="Account"
        >
          U
        </button>
      </div>
    </div>
  )
}
