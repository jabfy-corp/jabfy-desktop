const CORE_BASE_URL = 'http://localhost:8000'

export interface ModelsResponse {
  models: string[]
  available: boolean
  reason?: string
}

export interface RunStep {
  request_id: string
  status: 'pending' | 'requested' | 'approved' | 'rejected' | 'executed' | 'failed'
  reason: string | null
  device_id?: string
  action?: string
  params?: Record<string, unknown>
  history: { status: string; time: string }[]
}

export interface Run {
  id: string
  source: string
  model: string
  request: unknown
  status: 'queued' | 'planning' | 'completed' | 'failed' | 'rejected' | 'no_action' | string
  audio_url?: string
  reply?: string | null
  explanation: string | null
  error: string | null
  steps: RunStep[]
  created_at: string
  finished_at: string | null
}

export interface TokenUsageSample {
  timestamp: string
  model: string
  prompt_tokens: number
  completion_tokens: number
  total_tokens: number
}

export interface TokenUsageResponse {
  samples: TokenUsageSample[]
  total_tokens: number
}

export interface DeviceAction {
  action: string
  label: string
}

export interface HomeDevice {
  id: string
  name: string
  type: string
  room_name: string
  state: Record<string, unknown>
  actions: DeviceAction[]
}

export interface HomeContext {
  devices: HomeDevice[]
  status: string
}

export const TERMINAL_STATUSES = new Set(['completed', 'failed', 'rejected', 'no_action'])

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${CORE_BASE_URL}${path}`, init)
  if (!response.ok) {
    throw new Error(`Core answered ${response.status}`)
  }
  return response.json() as Promise<T>
}

export async function fetchHealth(): Promise<boolean> {
  try {
    await request<{ status: string }>('/health')
    return true
  } catch {
    return false
  }
}

export function fetchModels(): Promise<ModelsResponse> {
  return request<ModelsResponse>('/models')
}

export function fetchTokenUsage(): Promise<TokenUsageResponse> {
  return request<TokenUsageResponse>('/metrics/token-usage')
}

export function fetchHome(): Promise<HomeContext> {
  return request<HomeContext>('/simulation/home')
}

export interface CoreState {
  mqtt_connected: boolean
  entities: unknown[]
}

export function fetchState(): Promise<CoreState> {
  return request<CoreState>('/state')
}

export function sendPrompt(model: string, prompt: string): Promise<{ prompt_id: string }> {
  return request<{ prompt_id: string }>('/prompt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, prompt })
  })
}

export function fetchRun(promptId: string): Promise<Run> {
  return request<Run>(`/prompts/${promptId}`)
}


export async function fetchTtsHealth(): Promise<boolean> {
  return (await request<{ available: boolean }>('/tts/health')).available
}

export async function fetchReplyAudio(id: string, signal: AbortSignal): Promise<Blob> {
  const response = await fetch(`${CORE_BASE_URL}/prompts/${encodeURIComponent(id)}/audio`, { signal })
  if (!response.ok) throw new Error('Synthèse vocale indisponible.')
  return response.blob()
}
