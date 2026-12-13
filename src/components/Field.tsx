import type { ReactNode } from 'react'
import { clsx } from 'clsx'

export const inputCls =
  'h-10 w-full rounded-lg border border-line-strong bg-card px-3 text-ink outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20'
export const inputErrorCls = 'border-down focus:border-down focus:ring-down/20'

/** Label above a control; hint at the right of the label; error under the control. */
export default function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-baseline justify-between gap-2 text-[13px] text-ink-2">
        {label}
        {hint && <span className="text-[12px] text-muted">{hint}</span>}
      </span>
      {children}
      {error && <span className={clsx('block text-[12px] text-down')}>{error}</span>}
    </label>
  )
}
