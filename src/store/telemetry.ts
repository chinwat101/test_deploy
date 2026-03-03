import { create } from 'zustand'
import type { Telemetry, Device } from '../types/iot'

type Store = {
  series: Telemetry[]
  add: (t: Telemetry) => void
  metric: string
  setMetric: (m: string) => void
  devices: Device[]
  setDevices: (d: Device[]) => void
  addDevice: (d: Device) => void
}

export const useTelemetryStore = create<Store>((set) => ({
  series: [],
  add: (t) =>
    set((s) => ({
      series: [...s.series.slice(-2000), t]
    })),
  metric: 'salinity',
  setMetric: (m) => set({ metric: m }),
  devices: [],
  setDevices: (d) => set({ devices: d }),
  addDevice: (d) =>
    set((s) => ({
      devices: [...s.devices, d]
    }))
}))
