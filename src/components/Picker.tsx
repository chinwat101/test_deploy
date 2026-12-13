import { useEffect, useRef, useState, type ReactNode } from 'react'
import { clsx } from 'clsx'
import Icon from './Icon'

export type PickerItem = { value: string; label: string; detail?: string; lead?: ReactNode }

/** Pill that opens a menu (custom, not a native <select>). Esc and outside click close it. */
export default function Picker({
  value,
  items,
  onChange,
  label,
  className
}: {
  value?: string
  items: PickerItem[]
  onChange: (v: string) => void
  /** Small muted prefix inside the pill. */
  label?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement | null>(null)
  const current = items.find((i) => i.value === value)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={box} className={clsx('relative', className)}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex h-8 max-w-full items-center gap-2 rounded-full border border-line bg-card px-3 text-[13px] text-ink hover:bg-soft"
      >
        {label && <span className="text-muted">{label}</span>}
        {current?.lead}
        <span className="truncate">{current?.label ?? '—'}</span>
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul role="listbox" className="absolute left-0 top-10 z-50 max-h-80 min-w-[240px] overflow-auto rounded-xl bg-card p-1 shadow-pop">
          {items.map((i) => {
            const active = i.value === value
            return (
              <li key={i.value}>
                <button
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(i.value)
                    setOpen(false)
                  }}
                  className={clsx('flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px]', active ? 'bg-accent/[.06]' : 'hover:bg-soft')}
                >
                  {i.lead}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-ink">{i.label}</span>
                    {i.detail && <span className="block truncate text-[12px] text-muted">{i.detail}</span>}
                  </span>
                  {active && (
                    <span className="text-accent">
                      <Icon name="check" />
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
