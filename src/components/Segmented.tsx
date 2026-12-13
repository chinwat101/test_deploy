import type { ReactNode } from 'react'
import { clsx } from 'clsx'

type Option<T extends string> = { value: T; label: ReactNode; title?: string }

/** Segmented tabs: shrink and truncate on narrow screens, never scroll sideways. */
export default function Segmented<T extends string>({
  value,
  options,
  onChange,
  className
}: {
  value: T
  options: Option<T>[]
  onChange: (v: T) => void
  className?: string
}) {
  return (
    <div className={clsx('flex min-w-0 max-w-full rounded-lg bg-soft p-0.5', className)} role="tablist">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={clsx(
              'flex h-7 min-w-0 items-center justify-center gap-1.5 truncate whitespace-nowrap rounded-md px-2.5 text-[13px]',
              active ? 'bg-card text-ink shadow-card' : 'text-ink-2 hover:text-ink'
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
