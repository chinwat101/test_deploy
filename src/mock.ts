import { useTelemetryStore } from './store/telemetry'
import type { Telemetry } from './types/iot'

function rnd(n: number, v = 0.1) {
  return n + (Math.random() - 0.5) * v * n
}

/*
 * Fixture: triggers every state the screens can show.
 *   node-1  normal        salinity ≈ 42 PSU now, 36–48 over 24 h, never above the limit       owner u-1
 *   node-2  above limit   salinity ≈ 64 PSU now, 58–70 over 24 h (limit 60)                   owner u-1
 *   node-3  offline       stopped sending 3 minutes ago, plus a 45-min gap 5 h ago             owner u-2
 * History: 24 h at 1 reading/min, the last 6 min at 1 reading/s, then live every second.
 * Salinity follows an 8 h wave of ±6 PSU that is 0 at start time, so "now" values match the seeds.
 *
 * Expected Home answers: online 2/3, highest salinity ≈ 64 PSU on Sensor Node 2,
 * temperature avg ≈ 28.8 °C, humidity avg ≈ 61.5 %, light avg ≈ 565 lux (of 2 online).
 * Expected History answers (Node 2): 24 h → avg ≈ 64, peak ≈ 70, above limit ≈ 17.6 h (≈ 73%);
 *   1 h → above limit the whole hour. Node 3, 24 h → gaps ≈ 48m (45 min + 3 min offline), coverage ≈ 96.7%.
 */
const devicePool = [
  { id: 'node-1', name: 'Sensor Node 1', ownerId: 'u-1', lat: 13.736, lon: 100.523, live: true, seed: { salinity: 42, temperature: 28, humidity: 65, light: 520 } },
  { id: 'node-2', name: 'Sensor Node 2', ownerId: 'u-1', lat: 13.756, lon: 100.55, live: true, seed: { salinity: 64, temperature: 29.5, humidity: 58, light: 610 } },
  { id: 'node-3', name: 'Sensor Node 3', ownerId: 'u-2', lat: 13.74, lon: 100.49, live: false, seed: { salinity: 51, temperature: 27.4, humidity: 71, light: 480 } }
]

const MIN = 60_000
const HISTORY_MS = 24 * 60 * MIN
const FINE_MS = 6 * MIN
const OFFLINE_SINCE_MS = 3 * MIN
/** node-3 also sent nothing between 5 h and 4 h 15 m ago. */
const GAP = { id: 'node-3', from: 5 * 60 * MIN, to: 4 * 60 * MIN + 15 * MIN }

let t0 = Date.now()

/** Slow waves, all 0 at t0 so the latest readings sit on the seeds. */
function wave(ts: number, period: number, amp: number) {
  return amp * Math.sin((2 * Math.PI * (t0 - ts)) / period)
}

function reading(d: (typeof devicePool)[number], ts: number): Telemetry {
  return {
    deviceId: d.id,
    ts,
    metrics: {
      salinity: rnd(d.seed.salinity + wave(ts, 8 * 60 * MIN, 6), 0.02),
      temperature: rnd(d.seed.temperature + wave(ts, HISTORY_MS, 2), 0.01),
      humidity: rnd(d.seed.humidity + wave(ts, HISTORY_MS, -6), 0.02),
      light: rnd(d.seed.light + wave(ts, HISTORY_MS, 150), 0.05)
    }
  }
}

function sends(d: (typeof devicePool)[number], ts: number, now: number) {
  if (!d.live && ts > now - OFFLINE_SINCE_MS) return false
  if (d.id === GAP.id && ts >= now - GAP.from && ts <= now - GAP.to) return false
  return true
}

/** Fills the store and keeps adding live readings. Called once from App, so every page shares one feed. */
export function startMock() {
  const { setDevices, reset, addMany, add } = useTelemetryStore.getState()
  reset()
  setDevices(devicePool.map(({ id, name, lat, lon, ownerId }) => ({ id, name, lat, lon, ownerId, status: 'online' as const })))

  const now = Date.now()
  t0 = now
  const history: Telemetry[] = []
  for (let t = now - HISTORY_MS; t <= now; t += t < now - FINE_MS ? MIN : 1000) {
    devicePool.forEach((d) => {
      if (sends(d, t, now)) history.push(reading(d, t))
    })
  }
  addMany(history)

  const int = setInterval(() => {
    const ts = Date.now()
    devicePool.filter((d) => d.live).forEach((d) => add(reading(d, ts)))
  }, 1000)
  return () => clearInterval(int)
}
