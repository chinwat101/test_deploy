import { create } from 'zustand'
import type { Telemetry, Device } from '../types/iot'

type Store = {
  series: Telemetry[]
  /** Latest reading per device. Survives the series cap, so an old device still shows its last values. */
  latest: Record<string, Telemetry>
  add: (t: Telemetry) => void
  addMany: (ts: Telemetry[]) => void
  reset: () => void
  metric: string
  setMetric: (m: string) => void
  devices: Device[]
  setDevices: (d: Device[]) => void
  addDevice: (d: Device) => void
}

// 24 h at 1-min resolution plus live 1-s readings for 3 sensors, with room to run for a few hours.
const MAX_POINTS = 30000

export const useTelemetryStore = create<Store>((set) => ({
  series: [],
  latest: {},
  add: (t) =>
    set((s) => ({
      series: [...s.series.slice(-(MAX_POINTS - 1)), t],
      latest: { ...s.latest, [t.deviceId]: t }
    })),
  addMany: (ts) =>
    set((s) => {
      const latest = { ...s.latest }
      for (const t of ts) {
        if (!latest[t.deviceId] || t.ts >= latest[t.deviceId].ts) latest[t.deviceId] = t
      }
      return { series: [...s.series, ...ts].slice(-MAX_POINTS), latest }
    }),
  reset: () => set({ series: [], latest: {} }),
  metric: 'salinity',
  setMetric: (m) => set({ metric: m }),
  devices: [],
  setDevices: (d) => set({ devices: d }),
  addDevice: (d) =>
    set((s) => ({
      devices: [...s.devices, d]
    }))
}))
