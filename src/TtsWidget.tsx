import { useEffect, useState } from 'react'

const TICK_MS = 50
const WIDTH = 264
const HEIGHT = 264
const CX = 132
const CY = 146
const BASE_RADIUS = 52
const WAVE_REACH = 30 // max radial displacement at full amplitude
const POINTS = 72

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

export function TtsWidget({ speaking }: { speaking: boolean }) {
  const [time, setTime] = useState(0)
  useEffect(() => {
    if (!speaking) return
    const interval = window.setInterval(() => setTime(t => t + TICK_MS / 1000), TICK_MS)
    return () => window.clearInterval(interval)
  }, [speaking])
  const paths = RINGS.map(spec => ringPath(spec, speaking ? 0.7 : 0, time))

  return (
    <div className="tts-widget" title="Lecture de la réponse vocale">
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
          Kokoro · Jabfy TTS
        </text>
      </svg>
    </div>
  )
}
