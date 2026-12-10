import { fetchHealth, fetchState, fetchTtsHealth } from './core'

// guard validates commands inside the core process, so its liveness is core liveness
const probeGuard = () => fetchHealth()
const probeBus = async () => (await fetchState()).mqtt_connected
// STT has no desktop probe yet.
const probeOffline = async () => false

export const SERVICES = [
  { label: 'TTS', detail: 'Kokoro via Jabfy Core', probe: fetchTtsHealth },
  { label: 'STT', detail: 'speech-to-text service', probe: probeOffline },
  { label: 'GUARD', detail: 'policy engine (in core)', probe: probeGuard },
  { label: 'BUS', detail: 'mqtt broker link', probe: probeBus }
]

export const probeStt = SERVICES[1].probe
