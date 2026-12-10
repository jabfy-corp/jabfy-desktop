import { useEffect, useState } from 'react'
import { fetchReplyAudio } from './core'

export function ReplyAudio({ id, onSpeakingChange }: { id: string; onSpeakingChange: (playing: boolean) => void }) {
  const [src, setSrc] = useState('')
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    let url = ''
    fetchReplyAudio(id, controller.signal).then(blob => {
      if (controller.signal.aborted) return
      url = URL.createObjectURL(blob)
      setSrc(url)
    }).catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => {
      onSpeakingChange(false)
      controller.abort()
      if (url) URL.revokeObjectURL(url)
    }
  }, [id, attempt, onSpeakingChange])
  if (failed) return <button onClick={() => {
    setFailed(false)
    setSrc('')
    setAttempt(n => n + 1)
  }}>Audio indisponible · Réessayer</button>
  if (!src) return <small role="status">Synthèse vocale…</small>
  return <audio aria-label="Réponse vocale de Jabfy" controls autoPlay src={src}
    style={{ maxWidth: '100%' }} onPlaying={() => onSpeakingChange(true)} onPause={() => onSpeakingChange(false)}
    onEnded={() => onSpeakingChange(false)} onError={() => { onSpeakingChange(false); setFailed(true) }} />
}
