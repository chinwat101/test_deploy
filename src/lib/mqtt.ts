import { connect, MqttClient } from 'mqtt'
import type { Telemetry } from '../types/iot'

let client: MqttClient | null = null

export function startMqtt({
  url,
  topic,
  onData
}: {
  url: string
  topic: string
  onData: (t: Telemetry) => void
}) {
  client = connect(url)
  client.on('connect', () => {
    client?.subscribe(topic)
  })
  client.on('message', (_topic, payload) => {
    try {
      const t = JSON.parse(payload.toString())
      onData(t)
    } catch {}
  })
}

export function stopMqtt() {
  client?.end()
  client = null
}
