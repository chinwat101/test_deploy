import { useTelemetryStore } from './store/telemetry'

function rnd(n: number, v = 0.1) {
  return n + (Math.random() - 0.5) * v * n
}

const devicePool = [
  { id: 'node-1', name: 'Sensor Node 1', lat: 13.736, lon: 100.523 },
  { id: 'node-2', name: 'Sensor Node 2', lat: 13.756, lon: 100.55 },
  { id: 'node-3', name: 'Sensor Node 3', lat: 13.74, lon: 100.49 }
]

export function startMock() {
  const setDevices = useTelemetryStore.getState().setDevices
  setDevices([])
  const add = useTelemetryStore.getState().add
  let t = Date.now() - 5 * 60 * 1000
  const seed = { salinity: 60, temperature: 28, humidity: 65, light: 520 }
  for (let i = 0; i < 300; i++) {
    t += 1000
    devicePool.forEach((d) => {
      add({
        deviceId: d.id,
        ts: t,
        metrics: {
          salinity: rnd(seed.salinity, 0.02),
          temperature: rnd(seed.temperature, 0.01),
          humidity: rnd(seed.humidity, 0.02),
          light: rnd(seed.light, 0.05)
        }
      })
    })
  }
  const int = setInterval(() => {
    devicePool.forEach((d) => {
      add({
        deviceId: d.id,
        ts: Date.now(),
        metrics: {
          salinity: rnd(seed.salinity, 0.02),
          temperature: rnd(seed.temperature, 0.01),
          humidity: rnd(seed.humidity, 0.02),
          light: rnd(seed.light, 0.05)
        }
      })
    })
  }, 1000)
  return () => clearInterval(int)
}
