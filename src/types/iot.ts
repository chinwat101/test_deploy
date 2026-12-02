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
}



