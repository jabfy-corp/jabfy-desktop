import { useEffect, useState } from 'react'
import { fetchHome, type HomeDevice } from './core'

const POLL_MS = 2000

function stateText(key: string, value: unknown): string {
  const text = typeof value === 'object' ? JSON.stringify(value) : String(value)
  return key === 'state' ? text : `${key} ${text}`
}

export function DevicesWidget() {
  const [devices, setDevices] = useState<HomeDevice[]>([])
  const [online, setOnline] = useState(true)

  useEffect(() => {
    let cancelled = false
    const poll = async () => {
      try {
        const response = await fetchHome()
        if (cancelled) return
        setDevices(response.devices)
        setOnline(true)
      } catch {
        if (!cancelled) setOnline(false)
      }
    }
    poll()
    const interval = window.setInterval(poll, POLL_MS)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [])

  return (
    <div className="devices-widget" title="Devices the assistant can interact with">
      <div className="devices-header">
        <span className="devices-title">DEVICES</span>
        <span className="devices-count">
          {online ? `${devices.length}` : 'offline'}
        </span>
      </div>
      <ul className="device-list">
        {!online && <li className="device-empty">Core offline</li>}
        {online && devices.length === 0 && <li className="device-empty">No devices</li>}
        {devices.map((device) => (
          <li
            key={device.id}
            className="device-item"
            title={
              device.actions.length > 0
                ? device.actions.map((action) => action.label).join(', ')
                : 'Read-only sensor'
            }
          >
            <div className="device-line">
              <span className="device-name">{device.name}</span>
              <span className="device-room">{device.room_name}</span>
            </div>
            <div className="device-state">
              {device.actions.length === 0 && (
                <span className="device-state-chip readonly">sensor</span>
              )}
              {Object.entries(device.state).map(([key, value]) => (
                <span key={key} className="device-state-chip">
                  {stateText(key, value)}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
