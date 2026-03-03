import { useTelemetryStore } from '../store/telemetry'

export default function ActivityList({ title }: { title: string }) {
  const { devices, series } = useTelemetryStore()
  const last = series.slice(-1)[0]
  return (
    <div className="card p-4">
      <div className="text-sm font-medium mb-2">{title}</div>
      <div className="space-y-2">
        {devices.map((d) => (
          <div key={d.id} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500 inline-block"></span>
              <span className="text-sm">{d.name}</span>
            </div>
            <div className="text-xs text-gray-500">{last ? new Date(last.ts).toLocaleTimeString() : ''}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
