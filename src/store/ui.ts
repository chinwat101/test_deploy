import { create } from 'zustand'

/** State shared between pages (there is no router yet). */
type Store = {
  /** Overview: which side of the app is shown. Demo switch until there is a login. */
  role: 'farmer' | 'admin'
  setRole: (r: 'farmer' | 'admin') => void
  /** Sensor picked on Map / Home, carried to History. */
  sensorId?: string
  setSensorId: (id: string) => void
}

export const useUiStore = create<Store>((set) => ({
  role: 'farmer',
  setRole: (role) => set({ role }),
  setSensorId: (sensorId) => set({ sensorId })
}))

/** Who is "me" for each side of the demo (store/users.ts). */
export const CURRENT_USER: Record<'farmer' | 'admin', string> = { farmer: 'u-1', admin: 'u-admin' }
