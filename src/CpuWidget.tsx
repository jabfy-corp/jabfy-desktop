import { useEffect, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'

const POLL_MS = 1000

// 240° speedometer sweep. The circle dash pattern starts at 3 o'clock,
// so rotating by 150° puts the arc start at the bottom-left horn.
const CX = 64
const CY = 72
const RADIUS = 50
const ARC_LENGTH = (240 / 360) * 100 // pathLength is normalized to 100

function tone(load: number): string {
  if (load >= 85) return 'hot'
  if (load >= 60) return 'warm'
  return 'cool'
}

export function CpuWidget() {
  const [load, setLoad] = useState(0)

  useEffect(() => {
    const poll = async () => {
      try {
        const value = await invoke<number>('cpu_load')
        setLoad(Math.round(value))
      } catch {
        /* command unavailable outside the tauri runtime */
      }
    }
    poll()
    const interval = window.setInterval(poll, POLL_MS)
    return () => window.clearInterval(interval)
  }, [])

  const fill = (ARC_LENGTH * Math.min(100, load)) / 100

  return (
    <div className={`cpu-widget ${tone(load)}`} title="System CPU load">
      <svg viewBox="0 0 128 128" aria-hidden="true">
        <g transform={`rotate(150 ${CX} ${CY})`}>
          <circle
            className="cpu-track"
            cx={CX}
            cy={CY}
            r={RADIUS}
            pathLength={100}
            strokeDasharray={`${ARC_LENGTH} 100`}
          />
          {load > 0 && (
            <circle
              className="cpu-fill"
              cx={CX}
              cy={CY}
              r={RADIUS}
              pathLength={100}
              strokeDasharray={`${fill} 100`}
            />
          )}
        </g>
        <text className="cpu-label-text" x={CX} y={53} textAnchor="middle" dominantBaseline="central">
          CPU
        </text>
        <text className="cpu-value-text" x={CX} y={75} textAnchor="middle" dominantBaseline="central">
          {load}%
        </text>
      </svg>
    </div>
  )
}
