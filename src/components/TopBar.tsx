export default function TopBar({ title, onUserClick }: { title?: string; onUserClick?: () => void }) {
  return (
    <div className="h-16 border-b bg-white flex items-center justify-between px-6">
      <div className="text-sm text-gray-500">{title ?? 'Overview / Soil Salinity and Environmental Monitoring'}</div>
      <div className="flex items-center gap-3">
        <button className="px-4 py-1.5 border rounded-full" onClick={onUserClick}>
          User
        </button>
        <button className="h-9 w-9 rounded-full border flex items-center justify-center">⚙</button>
      </div>
    </div>
  )
}
