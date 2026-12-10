import { useCallback, useEffect, useRef, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'

const PORT_KEY = 'jabfy-simulation-port'

export function readSimulationPort(): number {
  const port = Number(window.localStorage.getItem(PORT_KEY))
  return Number.isInteger(port) && port > 0 && port <= 65535 ? port : 8080
}

export function saveSimulationPort(port: number) {
  window.localStorage.setItem(PORT_KEY, String(port))
}

export function SimulationPanel({ port, theme }: { port: number; theme: 'light' | 'dark' }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const origin = `http://127.0.0.1:${port}`
  const sendTheme = useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: 'jabfy:theme', theme }, origin)
  }, [origin, theme])
  useEffect(sendTheme, [sendTheme])

  const [status, setStatus] = useState<'checking' | 'ready' | 'offline'>('checking')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    invoke<boolean>('simulation_available', { port })
      .then((available) => { if (active) setStatus(available ? 'ready' : 'offline') })
      .catch(() => { if (active) setStatus('offline') })
    return () => { active = false }
  }, [port, attempt])

  if (status === 'ready') {
    return <iframe title="Simulateur de maison 3D" ref={frame} src={origin} onLoad={sendTheme}
      sandbox="allow-scripts allow-same-origin allow-forms allow-downloads" />
  }

  return (
    <div className="simulation-status" role="status">
      {status === 'checking' ? 'Connexion au simulateur…' : (
        <>
          <h1>Simulateur hors ligne</h1>
          <p>Vérifie le port {port} dans Configuration ou lance la maison depuis jabfy-deploy.</p>
          <code>python3 scripts/deploy.py up</code>
          <button className="simulation-button" onClick={() => {
            setStatus('checking')
            setAttempt((previous) => previous + 1)
          }}>Réessayer</button>
        </>
      )}
    </div>
  )
}
