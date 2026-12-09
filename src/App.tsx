import { useEffect, useState } from 'react'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { fetchHealth, fetchModels } from './core'
import { SERVICES } from './services'
import { CpuWidget } from './CpuWidget'
import { RamWidget } from './RamWidget'
import { TtsWidget } from './TtsWidget'
import { TokenUsageWidget } from './TokenUsageWidget'
import { AssistantWidget } from './AssistantWidget'
import { SimulationPanel, readSimulationPort, saveSimulationPort } from './SimulationPanel'
import { SettingsPanel } from './SettingsPanel'
import { DevicesWidget } from './DevicesWidget'
import { ServicesWidget } from './ServiceWidget'
import { CallsHeatmapWidget } from './CallsHeatmapWidget'
import { WidgetGrid } from './WidgetGrid'
import { JabfyLogo } from './JabfyLogo'

type Theme = 'light' | 'dark'
type Tab = 'home' | 'simulation' | 'devices' | 'calls' | 'email' | 'rules' | 'config'

const THEME_STORAGE_KEY = 'jabfy-theme'

const getInitialTheme = (): Theme => {
  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)
  if (storedTheme === 'light' || storedTheme === 'dark') return storedTheme
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])

  return matches
}

function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [tab, setTab] = useState<Tab>('home')
  const [simulationOpened, setSimulationOpened] = useState(false)
  const [simulationPort, setSimulationPort] = useState(readSimulationPort)
  const [speaking, setSpeaking] = useState(false)
  const [coreOnline, setCoreOnline] = useState(false)
  const [models, setModels] = useState<string[]>([])
  const [modelsAvailable, setModelsAvailable] = useState(false)
  const [model, setModel] = useState('')

  useEffect(() => {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  useEffect(() => {
    let cancelled = false
    const check = async () => {
      const online = await fetchHealth()
      if (cancelled) return
      setCoreOnline(online)
      if (online) {
        try {
          const response = await fetchModels()
          if (cancelled) return
          setModels(response.models)
          setModelsAvailable(response.available)
          setModel((current) =>
            current && response.models.includes(current) ? current : response.models[0] ?? ''
          )
        } catch {
          /* models endpoint failure is non-fatal */
        }
      }
    }
    check()
    const interval = window.setInterval(check, 5000)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [])

  const toggleTheme = () => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }

  const wideLayout = useMediaQuery('(min-width: 1200px)')

  return (
    <div className="app" data-theme={theme}>
      <div className="drag-region" data-tauri-drag-region>
        <div className="title-group">
          <JabfyLogo />
          <span className="title">Jabfy</span>
        </div>
        <div className="conn" title={coreOnline ? 'Core reachable' : 'Core unreachable'}>
          <span className={`dot ${coreOnline ? 'online' : 'offline'}`} />
          <span className="conn-label">{coreOnline ? 'core' : 'offline'}</span>
        </div>
        <button
          className="close-btn"
          onClick={() => getCurrentWindow().close()}
          aria-label="Close"
        >
          ×
        </button>
      </div>

      <div className="app-body">
        <aside className="sidebar">
          <nav className="sidebar-nav" aria-label="Primary">
            <button
              type="button"
              className={`nav-item ${tab === 'home' ? 'active' : ''}`}
              aria-current={tab === 'home' ? 'page' : undefined}
              aria-label="Home"
              onClick={() => setTab('home')}
            >
              {/* Home 5 by Dmitriy Novikov — Source: https://www.svgrepo.com/svg/442509/home-5 — License: CC Attribution */}
              <svg
                className="nav-icon"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M21 17.8109V10.8663C21 9.88216 20.5726 8.95316 19.8418 8.34896L14.4558 3.89571C13.0113 2.70143 10.9887 2.70143 9.54424 3.89571L4.15818 8.34896C3.42742 8.95316 3 9.88216 3 10.8663V17.8109C3 19.5722 4.34315 21 6 21H8C8.55228 21 9 20.5523 9 20V16.7478C9 14.9865 10.3431 13.5587 12 13.5587C13.6569 13.5587 15 14.9865 15 16.7478V20C15 20.5523 15.4477 21 16 21H18C19.6569 21 21 19.5722 21 17.8109Z"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
            </button>
            <button
              type="button"
              className={`nav-item ${tab === 'devices' ? 'active' : ''}`}
              aria-current={tab === 'devices' ? 'page' : undefined}
              aria-label="Devices"
              onClick={() => setTab('devices')}
            >
              <svg
                className="nav-icon"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3v1h6v-1c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className={`nav-item ${tab === 'simulation' ? 'active' : ''}`}
              aria-current={tab === 'simulation' ? 'page' : undefined}
              aria-label="Maison 3D"
              title="Maison 3D"
              onClick={() => {
                setSimulationOpened(true)
                setTab('simulation')
              }}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
                <path d="m12 2 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10" />
              </svg>
            </button>
            <button
              type="button"
              className={`nav-item ${tab === 'calls' ? 'active' : ''}`}
              aria-current={tab === 'calls' ? 'page' : undefined}
              aria-label="Phone calls"
              onClick={() => setTab('calls')}
            >
              <svg
                className="nav-icon"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className={`nav-item ${tab === 'email' ? 'active' : ''}`}
              aria-current={tab === 'email' ? 'page' : undefined}
              aria-label="Email"
              onClick={() => setTab('email')}
            >
              <svg
                className="nav-icon"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" strokeWidth="2" />
                <path
                  d="m2 7 10 6 10-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className={`nav-item ${tab === 'rules' ? 'active' : ''}`}
              aria-current={tab === 'rules' ? 'page' : undefined}
              aria-label="Automation rules"
              onClick={() => setTab('rules')}
            >
              <svg
                className="nav-icon"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M13 2 3 14h7l-1 8 11-14h-7l0-6z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

          </nav>

          <div className="sidebar-footer">
            <button
              type="button"
              className={`nav-item ${tab === 'config' ? 'active' : ''}`}
              aria-current={tab === 'config' ? 'page' : undefined}
              aria-label="Configuration"
              onClick={() => setTab('config')}
            >
              <svg
                className="nav-icon"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? (
                <svg
                  className="theme-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />
                </svg>
              ) : (
                <svg
                  className="theme-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
              )}
            </button>
          </div>
        </aside>

        <main className="main">
          {simulationOpened && (
            <section className="simulation-pane" aria-label="Maison 3D" hidden={tab !== 'simulation'}>
              <SimulationPanel key={simulationPort} port={simulationPort} theme={theme} />
            </section>
          )}
          {tab === 'home' ? (
            <WidgetGrid
              columns={wideLayout ? 8 : 5}
              items={[
                {
                  id: 'assistant',
                  column: 1,
                  row: 1,
                  columns: 3,
                  rows: 2,
                  content: <AssistantWidget onSpeakingChange={setSpeaking} coreOnline={coreOnline} model={model} />
                },
                {
                  id: 'heatmap',
                  column: wideLayout ? 4 : 1,
                  row: wideLayout ? 1 : 3,
                  columns: 2,
                  rows: 2,
                  content: <CallsHeatmapWidget />
                },
                {
                  id: 'services',
                  column: wideLayout ? 6 : 3,
                  row: wideLayout ? 1 : 3,
                  columns: 1,
                  rows: 2,
                  content: <ServicesWidget services={SERVICES} />
                },
                {
                  id: 'cpu',
                  column: wideLayout ? 7 : 4,
                  row: 1,
                  columns: 1,
                  rows: 1,
                  content: <CpuWidget />
                },
                {
                  id: 'ram',
                  column: wideLayout ? 8 : 5,
                  row: 1,
                  columns: 1,
                  rows: 1,
                  content: <RamWidget />
                },
                {
                  id: 'token-usage',
                  column: wideLayout ? 7 : 4,
                  row: 2,
                  columns: 2,
                  rows: 1,
                  content: <TokenUsageWidget />
                },
                {
                  id: 'tts',
                  column: wideLayout ? 4 : 4,
                  row: 3,
                  columns: 2,
                  rows: 2,
                  content: <TtsWidget speaking={speaking} />
                }
              ]}
            />
          ) : tab === 'devices' ? (
            <div className="devices-tab">
              <DevicesWidget />
            </div>
          ) : tab === 'calls' || tab === 'email' || tab === 'rules' ? (
            <div className="empty-tab">
              <span className="empty-tab-title">
                {tab === 'calls' ? 'Phone calls management' : tab === 'email' ? 'Email management' : 'Automation rules'}
              </span>
              <span className="empty-tab-subtitle">coming soon</span>
            </div>
          ) : tab === 'config' ? (
            <SettingsPanel
              simulationPort={simulationPort}
              onSimulationPortChange={(port) => {
                saveSimulationPort(port)
                setSimulationPort(port)
              }}
              coreOnline={coreOnline}
              models={models}
              modelsAvailable={modelsAvailable}
              model={model}
              onModelChange={setModel}
            />
          ) : null}
        </main>
      </div>
    </div>
  )
}

export default App
