interface SettingsPanelProps {
  coreOnline: boolean
  models: string[]
  modelsAvailable: boolean
  model: string
  onModelChange: (model: string) => void
}

export function SettingsPanel({
  coreOnline,
  models,
  modelsAvailable,
  model,
  onModelChange
}: SettingsPanelProps) {
  return (
    <div className="panel">
      <div className="panel-header">
        <h1>Configuration</h1>
        <p>Core and model settings.</p>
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
    </div>
  )
}
