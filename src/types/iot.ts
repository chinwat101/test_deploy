export type Telemetry = {
  deviceId: string
  ts: number
  metrics: Record<string, number>
}

export type Device = {
  id: string
  name: string
  status: 'online' | 'offline'
  lastSeen?: number
  lat?: number
  lon?: number
  /** User who owns the sensor (store/users.ts). */
  ownerId?: string
}

export type User = {
  id: string
  firstName: string
  lastName: string
  email: string
  role: 'admin' | 'farmer'
  joinedAt: number
  lastActiveAt?: number
}
