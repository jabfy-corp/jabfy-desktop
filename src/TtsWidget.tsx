import { useEffect, useState } from 'react'

const TICK_MS = 50
const WIDTH = 264
const HEIGHT = 264
const CX = 132
const CY = 146
const BASE_RADIUS = 52
const WAVE_REACH = 30 // max radial displacement at full amplitude
const POINTS = 72

interface SimState {
  speaking: boolean
  timeLeft: number
  amplitude: number
  syllablePhase: number
  time: number
}

function tickSimulation(state: SimState): void {
  state.time += TICK_MS / 1000
  state.timeLeft -= TICK_MS
  if (state.timeLeft <= 0) {
    state.speaking = !state.speaking
    state.timeLeft = state.speaking ? 900 + Math.random() * 1800 : 350 + Math.random() * 1100
  }

  let target = 0
  if (state.speaking) {
    state.syllablePhase += (TICK_MS / 1000) * Math.PI * 2 * (3.6 + Math.random() * 1.2)
    const syllable = Math.max(0, Math.sin(state.syllablePhase))
    const wordGap = Math.random() < 0.04 ? 0 : 1
    target = (0.35 + 0.65 * syllable) * wordGap * (0.55 + Math.random() * 0.45)
  } else {
    state.syllablePhase = 0
  }

  const rate = target > state.amplitude ? 0.45 : 0.18
  state.amplitude += (target - state.amplitude) * rate
}

interface RingSpec {
  className: string
  ampScale: number
  spin: number // rad/s
  freqLow: number
  freqHigh: number
  phase: number
}

const RINGS: RingSpec[] = [
  { className: 'tts-ring-outer', ampScale: 0.55, spin: 0.25, freqLow: 2, freqHigh: 4, phase: 0 },
  { className: 'tts-ring-mid', ampScale: 0.8, spin: -0.35, freqLow: 3, freqHigh: 5, phase: 2.1 },
  { className: 'tts-ring-inner', ampScale: 1.0, spin: 0.5, freqLow: 3, freqHigh: 6, phase: 4.2 }
]

function ringPath(spec: RingSpec, amplitude: number, time: number): string {
  const rotation = time * spec.spin + spec.phase
  const wobble = amplitude * WAVE_REACH * spec.ampScale
  const breath = 1.5 + Math.sin(time * 1.4) * 1.2 // gentle idle breathing
  let path = ''
  for (let i = 0; i <= POINTS; i++) {
    const angle = (i / POINTS) * Math.PI * 2
    const theta = angle + rotation
    const wave =
      Math.sin(theta * spec.freqLow + time * 2.2) * 0.6 +
      Math.sin(theta * spec.freqHigh - time * 3.1) * 0.4
    const radius = BASE_RADIUS + breath + wave * wobble
    const x = CX + Math.cos(angle) * radius
    const y = CY + Math.sin(angle) * radius
    path += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return `${path}Z`
}

export function TtsWidget() {
  const [paths, setPaths] = useState<string[]>(() => RINGS.map(() => ''))
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    const state: SimState = { speaking: false, timeLeft: 600, amplitude: 0, syllablePhase: 0, time: 0 }
    const interval = window.setInterval(() => {
      tickSimulation(state)
      setPaths(RINGS.map((spec) => ringPath(spec, state.amplitude, state.time)))
      setSpeaking(state.amplitude > 0.06)
    }, TICK_MS)
    return () => window.clearInterval(interval)
  }, [])

  return (
    <div className="tts-widget" title="TTS output (simulated)">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="TTS output visualizer">
        <defs>
          <radialGradient id="tts-core-gradient" cx="50%" cy="42%" r="65%">
            <stop className="tts-core-stop-inner" offset="0%" />
            <stop className="tts-core-stop-outer" offset="100%" />
          </radialGradient>
        </defs>
        <text className="tts-label-text" x="16" y="24">
          TTS
        </text>
        <text className={`tts-status-text ${speaking ? 'active' : ''}`} x="248" y="24" textAnchor="end">
          {speaking ? 'speaking' : 'idle'}
        </text>
        {paths.map((d, index) => (
          <path key={index} className={RINGS[index].className} d={d} />
        ))}
        <text className="tts-footer-text" x="16" y="252">
          simulated output
        </text>
      </svg>
    </div>
  )
}
