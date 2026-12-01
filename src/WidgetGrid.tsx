import type { ReactNode } from 'react'

const CELL_SIZE = 128
const GAP_SIZE = 8

export interface WidgetGridItem {
  id: string
  columns: number
  rows: number
  column?: number
  row?: number
  content: ReactNode
}

interface WidgetGridProps {
  columns: number
  items: WidgetGridItem[]
}

export function WidgetGrid({ columns, items }: WidgetGridProps) {
  return (
    <div
      className="widget-grid"
      style={{
        gridTemplateColumns: `repeat(${columns}, ${CELL_SIZE}px)`,
        gridAutoRows: `${CELL_SIZE}px`,
        gap: `${GAP_SIZE}px`
      }}
    >
      {items.map((item) => (
        <div
          key={item.id}
          className="widget-cell"
          style={{
            gridColumn: item.column ? `${item.column} / span ${item.columns}` : `span ${item.columns}`,
            gridRow: item.row ? `${item.row} / span ${item.rows}` : `span ${item.rows}`
          }}
        >
          {item.content}
        </div>
      ))}
    </div>
  )
}
