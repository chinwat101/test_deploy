export async function fetchTelemetry(params: {
  deviceId: string
  from: string
  to: string
  metric: string
}) {
  const q = new URLSearchParams(params as any).toString()
  const r = await fetch(`/api/telemetry?${q}`)
  return r.json()
}
