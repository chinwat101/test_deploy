import type { ReactNode } from 'react'
import { clsx } from 'clsx'
import Icon, { type IconName } from './Icon'

export type Delta = { text: string; tone: 'good' | 'bad' | 'neutral' }

type Props = {
  label: string
  icon: IconName
  /** undefined = still loading (skeleton); '—' = no data. */
  value?: string
  unit?: string
  chip?: ReactNode
  delta?: Delta
  baseline?: ReactNode
  /** Middle row: sparkline, bullet bar or status strip. */
  children?: ReactNode
  className?: string
}

const TONE = { good: 'text-up', bad: 'text-down', neutral: 'text-ink-2' }

export default function KpiCard({ label, icon, value, unit, chip, delta, baseline, children, className }: Props) {
  return (
    <div className={clsx('card flex min-w-0 flex-col gap-3 p-4', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[13px] text-ink-2">{label}</span>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-soft text-ink-2">
          <Icon name={icon} />
        </span>
      </div>
      <div className="flex min-w-0 items-baseline gap-1.5">
        {value === undefined ? (
          <span className="h-7 w-24 animate-pulse rounded-md bg-soft" />
        ) : (
          <>
            <span className="text-[28px] font-semibold leading-none tracking-tight tabular-nums">{value}</span>
            {unit && value !== '—' && <span className="text-ink-2">{unit}</span>}
            {chip && <span className="ml-auto self-center">{chip}</span>}
          </>
        )}
      </div>
      <div className="h-7">{children}</div>
      <div className="flex min-w-0 items-center gap-1.5 truncate text-[13px] text-muted tabular-nums">
        {delta && <span className={clsx('font-medium', TONE[delta.tone])}>{delta.text}</span>}
        {baseline}
      </div>
    </div>
  )
}

export function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const d = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i / (values.length - 1)) * 100},${26 - ((v - min) / span) * 22}`).join(' ')
  return (
    <svg viewBox="0 0 100 28" preserveAspectRatio="none" className="h-7 w-full overflow-visible">
      <path d={d} fill="none" className="stroke-accent/70" strokeWidth={1.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  )
}

/** Value against a limit: fill to the value, a tick at the limit. */
export function LimitBar({ value, limit }: { value?: number; limit: number }) {
  const max = limit * 1.25
  const pct = (n: number) => `${Math.min(100, Math.max(0, (n / max) * 100))}%`
  const over = typeof value === 'number' && value >= limit
  return (
    <div className="flex h-7 items-center">
      <div className="relative h-1.5 w-full rounded-full bg-line">
        {typeof value === 'number' && (
          <div className={clsx('absolute inset-y-0 left-0 rounded-full', over ? 'bg-warn' : 'bg-accent/60')} style={{ width: pct(value) }} />
        )}
        <div className="absolute -bottom-1.5 -top-1.5 w-0.5 rounded-full bg-ink" style={{ left: pct(limit) }} />
      </div>
    </div>
  )
}
