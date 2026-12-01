import { useEffect, useMemo, useState } from 'react'
import { fetchTokenUsage, type TokenUsageSample } from './core'

const POLL_MS = 2000
const WIDTH = 264
const HEIGHT = 128
const CHART_LEFT = 14
const CHART_RIGHT = 252
const CHART_TOP = 34
const CHART_BOTTOM = 102

const compactNumber = new Intl.NumberFormat(undefined, {
  notation: 'compact',
  maximumFractionDigits: 1
})

interface ChartPoint {
  x: number
  y: number
}

interface HourlyUsage {
  timestamp: number
  totalTokens: number
}

function timestamp(sample: TokenUsageSample): number | null {
  const parsed = Date.parse(sample.timestamp)
  return Number.isNaN(parsed) ? null : parsed
}

function formatTokens(value: number): string {
  return compactNumber.format(value)
}

const clampY = (y: number) => Math.min(CHART_BOTTOM, Math.max(CHART_TOP, y))

// Catmull-Rom spline rendered as cubic beziers; control points are clamped
// to the chart's y-range so peaks can't overshoot the baseline or top edge.
function smoothPath(points: ChartPoint[]): string {
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`
  for (let i = 0; i < points.length - 1; i++) {
    const prev = points[i - 1] ?? points[i]
    const from = points[i]
    const to = points[i + 1]
    const next = points[i + 2] ?? to
    const c1x = from.x + (to.x - prev.x) / 6
    const c1y = clampY(from.y + (to.y - prev.y) / 6)
    const c2x = to.x - (next.x - from.x) / 6
    const c2y = clampY(to.y - (next.y - from.y) / 6)
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${to.x.toFixed(2)} ${to.y.toFixed(2)}`
  }
  return d
}

function hourStart(time: number): number {
  const date = new Date(time)
  date.setMinutes(0, 0, 0)
  return date.getTime()
}

function bucketTokenUsageByHour(samples: TokenUsageSample[]): HourlyUsage[] {
  const buckets = new Map<number, number>()
  for (const sample of samples) {
    const time = timestamp(sample)
    if (time === null) continue
    const hour = hourStart(time)
    buckets.set(hour, (buckets.get(hour) ?? 0) + sample.total_tokens)
  }
  return Array.from(buckets.entries())
    .map(([hour, totalTokens]) => ({ timestamp: hour, totalTokens }))
    .sort((first, second) => first.timestamp - second.timestamp)
}

function buildChart(hourlyUsage: HourlyUsage[]) {
  if (hourlyUsage.length === 0) return null

  const times = hourlyUsage.map((usage) => usage.timestamp)
  const firstTime = Math.min(...times)
  const lastTime = Math.max(...times)
  const timeSpan = lastTime - firstTime
  const maxTokens = Math.max(...hourlyUsage.map((usage) => usage.totalTokens), 1)
  const chartWidth = CHART_RIGHT - CHART_LEFT
  const chartHeight = CHART_BOTTOM - CHART_TOP

  const points: ChartPoint[] = hourlyUsage.map((usage, index) => {
    const x = timeSpan > 0
      ? CHART_LEFT + ((times[index] - firstTime) / timeSpan) * chartWidth
      : CHART_LEFT + (hourlyUsage.length === 1 ? 0.5 : index / (hourlyUsage.length - 1)) * chartWidth
    const y = CHART_BOTTOM - (usage.totalTokens / maxTokens) * chartHeight
    return { x, y }
  })

  const linePath = points.length === 1
    ? `M ${points[0].x - 5} ${points[0].y} L ${points[0].x + 5} ${points[0].y}`
    : smoothPath(points)
  const areaPath = points.length > 1
    ? `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${CHART_BOTTOM} L ${points[0].x.toFixed(2)} ${CHART_BOTTOM} Z`
    : null

  return { linePath, areaPath, lastPoint: points[points.length - 1] }
}

export function TokenUsageWidget() {
  const [samples, setSamples] = useState<TokenUsageSample[]>([])
  const [online, setOnline] = useState(true)

  useEffect(() => {
    let cancelled = false
    const poll = async () => {
      try {
        const response = await fetchTokenUsage()
        if (cancelled) return
        setSamples(response.samples)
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

  const hourlyUsage = useMemo(() => bucketTokenUsageByHour(samples), [samples])
  const chart = useMemo(() => buildChart(hourlyUsage), [hourlyUsage])
  const latestHourTokens = hourlyUsage.length > 0
    ? hourlyUsage[hourlyUsage.length - 1].totalTokens
    : 0
  const latest = samples.length > 0 ? samples[samples.length - 1] : null
  const gridLines = [0.25, 0.5, 0.75].map(
    (ratio) => CHART_TOP + (CHART_BOTTOM - CHART_TOP) * ratio
  )

  return (
    <div className="token-usage-widget" title="Token usage per hour">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Token usage per hour">
        <defs>
          <linearGradient id="token-area-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop className="token-area-top" offset="0%" />
            <stop className="token-area-bottom" offset="100%" />
          </linearGradient>
        </defs>
        <text className="token-label-text" x="12" y="18">
          TOKENS / HOUR
        </text>
        <text className="token-total-text" x="252" y="18" textAnchor="end">
          {formatTokens(latestHourTokens)}/h
        </text>

        {gridLines.map((y) => (
          <line
            key={y}
            className="token-grid-line"
            x1={CHART_LEFT}
            x2={CHART_RIGHT}
            y1={y}
            y2={y}
          />
        ))}
        <line
          className="token-baseline"
          x1={CHART_LEFT}
          x2={CHART_RIGHT}
          y1={CHART_BOTTOM}
          y2={CHART_BOTTOM}
        />

        {chart?.areaPath && <path className="token-area" d={chart.areaPath} />}
        {chart && <path className="token-line" d={chart.linePath} />}
        {chart && (
          <circle
            className="token-last-point"
            cx={chart.lastPoint.x}
            cy={chart.lastPoint.y}
            r="3.5"
          />
        )}

        {!chart && (
          <text className="token-empty-text" x="132" y="68" textAnchor="middle">
            {online ? 'No token usage yet' : 'Core offline'}
          </text>
        )}

        <text className="token-footer-text" x="12" y="120">
          {online ? `${samples.length} calls` : 'core offline'}
        </text>
        <text className="token-footer-text token-latest-text" x="252" y="120" textAnchor="end">
          {latest ? `+${formatTokens(latest.total_tokens)}` : ''}
        </text>
      </svg>
    </div>
  )
}
