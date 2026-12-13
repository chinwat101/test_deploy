import { formatAgo } from '../lib/sensors'

/** "Updated 1s ago" with a live dot; grey dot when the feed is older than a minute. */
export default function UpdatedPill({ lastTs, now }: { lastTs: number; now: number }) {
  return (
    <span className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-card px-3 text-[13px] text-ink-2 tabular-nums">
      <span className={`h-1.5 w-1.5 rounded-full ${lastTs && now - lastTs < 60_000 ? 'bg-live' : 'bg-muted'}`} />
      {lastTs ? `Updated ${formatAgo(now - lastTs)}` : 'Waiting for data'}
    </span>
  )
}
