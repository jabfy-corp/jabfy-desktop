import { useState } from 'react'

interface SettingsPanelProps {
  simulationPort: number
  onSimulationPortChange: (port: number) => void
  coreOnline: boolean
  models: string[]
  modelsAvailable: boolean
  model: string
  onModelChange: (model: string) => void
}

export function SettingsPanel({
  simulationPort,
  onSimulationPortChange,
  coreOnline,
  models,
  modelsAvailable,
  model,
  onModelChange
}: SettingsPanelProps) {
  const [port, setPort] = useState(String(simulationPort))
  return (
    <div className="panel">
      <div className="panel-header">
        <h1>Configuration</h1>

      </div>

      <div className="field">
        <label className="field-label" htmlFor="model-select">
          Core model
        </label>
        <select
          id="model-select"
          className="model-select"
          value={model}
          onChange={(event) => onModelChange(event.target.value)}
          disabled={!coreOnline || models.length === 0}
        >
          {models.length === 0 && (
            <option value="">
              {modelsAvailable ? 'no models' : 'backend unavailable'}
            </option>
          )}
          {models.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <form className="field" onSubmit={(event) => {
        event.preventDefault()
        onSimulationPortChange(Number(port))
      }}>
        <label className="field-label" htmlFor="simulation-port">Port local du simulateur</label>
        <input id="simulation-port" className="model-select" type="number" min="1" max="65535"
          required value={port} onChange={(event) => setPort(event.target.value)} />
        <button className="simulation-button" disabled={Number(port) === simulationPort}>
          Appliquer
        </button>
      </form>
    </div>
  )
}
