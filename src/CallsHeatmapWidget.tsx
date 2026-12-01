import { useEffect, useMemo, useState } from 'react'
import { fetchTokenUsage, type TokenUsageSample } from './core'

const POLL_MS = 10000
const WEEKDAYS = 7

interface DayCell {
  key: string
  day: number
  count: number
}

function dayKey(year: number, month: number, day: number): string {
  return `${year}-${month}-${day}`
}

function countCallsPerDay(samples: TokenUsageSample[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const sample of samples) {
    const time = Date.parse(sample.timestamp)
    if (Number.isNaN(time)) continue
    const date = new Date(time)
    const key = dayKey(date.getFullYear(), date.getMonth(), date.getDate())
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts
}

function level(count: number, max: number): number {
  if (count === 0 || max === 0) return 0
  return Math.min(4, Math.ceil((count / max) * 4))
}

export function CallsHeatmapWidget() {
  const [samples, setSamples] = useState<TokenUsageSample[]>([])
  const [online, setOnline] = useState(true)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const response = await fetchTokenUsage()
        if (cancelled) return
        setSamples(response.samples)
        setOnline(true)
      } catch {
        if (!cancelled) setOnline(false)
      }
    }
    load()
    const interval = window.setInterval(load, POLL_MS)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [])

  const month = useMemo(() => {
    const now = new Date()
    const year = now.getFullYear()
    const monthIndex = now.getMonth()
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
    // convert Sunday-first getDay() to Monday-first index
    const firstWeekday = (new Date(year, monthIndex, 1).getDay() + 6) % 7
    const counts = countCallsPerDay(samples)

    const cells: (DayCell | null)[][] = []
    const weekCount = Math.ceil((firstWeekday + daysInMonth) / 7)

    for (let week = 0; week < weekCount; week++) {
      const column: (DayCell | null)[] = []
      for (let weekday = 0; weekday < WEEKDAYS; weekday++) {
        const dayIndex = week * WEEKDAYS + weekday - firstWeekday
        if (dayIndex < 0 || dayIndex >= daysInMonth) {
          column.push(null)
        } else {
          const day = dayIndex + 1
          const key = dayKey(year, monthIndex, day)
          column.push({ key, day, count: counts.get(key) ?? 0 })
        }
      }
      cells.push(column)
    }

    let max = 0
    let total = 0
    for (const cell of cells.flat()) {
      if (cell) {
        max = Math.max(max, cell.count)
        total += cell.count
      }
    }
    return {
      cells,
      max,
      total,
      monthName: now.toLocaleString(undefined, { month: 'long' })
    }
  }, [samples])

  return (
    <div className="heatmap-widget" title="LLM calls per day, current month">
      <div className="heatmap-header">
        <span className="widget-label">CALLS / DAY</span>
        <span className="heatmap-month">{month.monthName}</span>
      </div>
      <div className="heatmap-grid">
        {month.cells.flatMap((column, week) =>
          column.map((cell, weekday) =>
            cell === null ? (
              <span key={`${week}-${weekday}`} className="heat-cell spacer" />
            ) : (
              <span
                key={cell.key}
                className={`heat-cell l${level(cell.count, month.max)}`}
                title={`${cell.day} ${month.monthName}: ${cell.count} call${cell.count === 1 ? '' : 's'}`}
              />
            )
          )
        )}
      </div>
      <div className="heatmap-footer">
        <span className="heatmap-total">{online ? `${month.total} calls` : 'core offline'}</span>
        <span className="heatmap-legend">
          less
          {[1, 2, 3, 4].map((l) => (
            <span key={l} className={`heat-cell legend l${l}`} />
          ))}
          more
        </span>
      </div>
    </div>
  )
}
