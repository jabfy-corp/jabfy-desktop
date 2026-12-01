import { fetchHealth, fetchState } from './core'

// guard validates commands inside the core process, so its liveness is core liveness
const probeGuard = () => fetchHealth()
const probeBus = async () => (await fetchState()).mqtt_connected
// tts / stt services are not wired yet — always offline until they exist
const probeOffline = async () => false

export const SERVICES = [
  { label: 'TTS', detail: 'text-to-speech service', probe: probeOffline },
  { label: 'STT', detail: 'speech-to-text service', probe: probeOffline },
  { label: 'GUARD', detail: 'policy engine (in core)', probe: probeGuard },
  { label: 'BUS', detail: 'mqtt broker link', probe: probeBus }
]

export const probeStt = SERVICES[1].probe
