import { useMemo } from 'react'
import { useTelemetryStore } from '../store/telemetry'
import { buildRows, sortByAttention } from './sensors'

/** Every sensor with its status at `now`, problems first. */
export function useSensorRows(now: number) {
  const devices = useTelemetryStore((s) => s.devices)
  const series = useTelemetryStore((s) => s.series)
  const latest = useTelemetryStore((s) => s.latest)
  return useMemo(() => sortByAttention(buildRows(devices, series, latest, now)), [devices, series, latest, now])
}

/** Newest reading time across all sensors (0 = none yet). */
export function useLastUpdate() {
  const latest = useTelemetryStore((s) => s.latest)
  return useMemo(() => Math.max(0, ...Object.values(latest).map((t) => t.ts)), [latest])
}
