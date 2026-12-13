import { clsx } from 'clsx'
import { STATUS_LABEL, type SensorStatus } from '../lib/sensors'

const STYLE: Record<SensorStatus, string> = {
  ok: 'text-ink-2 px-0',
  high: 'bg-warn/15 text-warn-ink px-2',
  offline: 'bg-down/10 text-down px-2',
  nodata: 'bg-soft text-muted px-2'
}

export default function StatusChip({ status, suffix }: { status: SensorStatus; suffix?: string }) {
  return (
    <span className={clsx('inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full text-[12px] font-medium', STYLE[status])}>
      {status === 'ok' && <span className="h-1.5 w-1.5 rounded-full bg-live" />}
      {STATUS_LABEL[status]}
      {suffix && <span className="font-normal opacity-80">· {suffix}</span>}
    </span>
  )
}
