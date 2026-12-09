import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchRun, sendPrompt, TERMINAL_STATUSES, type Run } from './core'
import { ReplyAudio } from './ReplyAudio'
import { probeStt } from './services'

const STEP_ICONS: Record<string, string> = {
  pending: '…',
  requested: '→',
  approved: '✓',
  executed: '✓',
  rejected: '✗',
  failed: '✗'
}

interface AssistantWidgetProps {
  onSpeakingChange: (speaking: boolean) => void
  coreOnline: boolean
  model: string
}

export function AssistantWidget({ coreOnline, model, onSpeakingChange }: AssistantWidgetProps) {
  const [prompt, setPrompt] = useState('')
  const [run, setRun] = useState<Run | null>(null)
  const [sendError, setSendError] = useState<string | null>(null)
  const [sttOnline, setSttOnline] = useState(false)
  const pollRef = useRef<number | null>(null)

  useEffect(() => {
    let cancelled = false
    const check = async () => {
      try {
        const online = await probeStt()
        if (!cancelled) setSttOnline(online)
      } catch {
        if (!cancelled) setSttOnline(false)
      }
    }
    check()
    const interval = window.setInterval(check, 5000)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [])

  const stopPolling = useCallback(() => {
    if (pollRef.current !== null) {
      window.clearInterval(pollRef.current)
      pollRef.current = null
    }
  }, [])

  useEffect(() => stopPolling, [stopPolling])

  const submit = async () => {
    const text = prompt.trim()
    if (!text || !model) return
    setSendError(null)
    setRun(null)
    stopPolling()
    try {
      const { prompt_id } = await sendPrompt(model, text)
      const poll = async () => {
        try {
          const current = await fetchRun(prompt_id)
          setRun(current)
          if (TERMINAL_STATUSES.has(current.status)) stopPolling()
        } catch {
          /* run may not be registered yet */
        }
      }
      pollRef.current = window.setInterval(poll, 1000)
      await poll()
    } catch (error) {
      setSendError(error instanceof Error ? error.message : 'Failed to reach core')
    }
  }

  const busy = run !== null && !TERMINAL_STATUSES.has(run.status)

  return (
    <div className="panel assistant-widget">
      <span className="widget-label">PROMPT</span>

      <div className="assistant-body">
        {sendError && <p className="error">{sendError}</p>}

        {!run && !sendError && (
          <span className="assistant-hint">send a message to control your home</span>
        )}

        {run && (
          <div className="run">
            <div className="run-status">
              <span className={`badge status-${run.status}`}>{run.status}</span>
              {!run.reply && run.explanation && <span className="explanation">{run.explanation}</span>}
            </div>
            {run.reply && <p role="status">{run.reply}</p>}
            {run.audio_url && <ReplyAudio onSpeakingChange={onSpeakingChange} key={run.id} id={run.id} />}
            {run.error && <p className="error">{run.error}</p>}
            {run.steps.length > 0 && (
              <ul className="steps">
                {run.steps.map((step) => (
                  <li key={step.request_id} className={`step step-${step.status}`}>
                    <span className="step-icon">{STEP_ICONS[step.status] ?? '•'}</span>
                    <span className="step-label">
                      {step.device_id ?? 'device'} · {step.action ?? 'action'}
                      {step.params && Object.keys(step.params).length > 0 && (
                        <span className="step-params"> {JSON.stringify(step.params)}</span>
                      )}
                    </span>
                    {step.reason && <span className="step-reason">{step.reason}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="row">
        <input
          className="prompt-input"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') submit()
          }}
          placeholder="turn off the lights"
          disabled={!coreOnline}
        />
        <button
          className="mic-btn"
          disabled={!sttOnline}
          aria-label="Voice input"
          title={sttOnline ? 'Voice input' : 'STT offline'}
        >
          <svg
            className="mic-icon"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect x="9" y="2" width="6" height="12" rx="3" stroke="currentColor" strokeWidth="2" />
            <path
              d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <button
          className="send-btn"
          onClick={submit}
          disabled={!coreOnline || !model || !prompt.trim() || busy}
          aria-label="Send prompt"
        >
          <svg
            className="send-icon"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

    </div>
  )
}
