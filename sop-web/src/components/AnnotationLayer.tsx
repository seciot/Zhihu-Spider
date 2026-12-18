import type { MouseEvent } from 'react'
import type { Annotation } from '../data/types'

type Props = {
  annotations: Annotation[]
  selectedId?: string | null
  interactive?: boolean
  onSelect?: (id: string | null) => void
}

const VB_W = 480
const VB_H = 280

function pctToX(p: number) {
  return (p / 100) * VB_W
}
function pctToY(p: number) {
  return (p / 100) * VB_H
}

/** 在附图 SVG 上渲染注释（箭头 / 序号 / 文字框 / 关键点） */
export function AnnotationLayer({
  annotations,
  selectedId,
  interactive = false,
  onSelect,
}: Props) {
  if (!annotations.length) return null

  return (
    <g className="anno-layer" aria-hidden={!interactive}>
      {annotations.map((a) => {
        const selected = a.id === selectedId
        const common = {
          className: selected ? 'anno anno--selected' : 'anno',
          onClick: interactive
            ? (e: MouseEvent) => {
                e.stopPropagation()
                onSelect?.(a.id)
              }
            : undefined,
          style: interactive ? { cursor: 'pointer' } : undefined,
        }

        switch (a.kind) {
          case 'arrow': {
            const x1 = pctToX(a.x)
            const y1 = pctToY(a.y)
            const x2 = pctToX(a.x2 ?? a.x + 12)
            const y2 = pctToY(a.y2 ?? a.y)
            const angle = Math.atan2(y2 - y1, x2 - x1)
            const head = 10
            const hx1 = x2 - head * Math.cos(angle - Math.PI / 6)
            const hy1 = y2 - head * Math.sin(angle - Math.PI / 6)
            const hx2 = x2 - head * Math.cos(angle + Math.PI / 6)
            const hy2 = y2 - head * Math.sin(angle + Math.PI / 6)
            return (
              <g key={a.id} {...common}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  className="anno-arrow-line"
                  strokeWidth={selected ? 3.5 : 2.5}
                />
                <polygon
                  points={`${x2},${y2} ${hx1},${hy1} ${hx2},${hy2}`}
                  className="anno-arrow-head"
                />
                {a.text && (
                  <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 8} className="anno-label">
                    {a.text}
                  </text>
                )}
                {interactive && (
                  <>
                    <circle cx={x1} cy={y1} r={5} className="anno-handle" />
                    <circle cx={x2} cy={y2} r={5} className="anno-handle" />
                  </>
                )}
              </g>
            )
          }
          case 'number': {
            const cx = pctToX(a.x)
            const cy = pctToY(a.y)
            const n = a.number ?? 1
            return (
              <g key={a.id} {...common}>
                <circle cx={cx} cy={cy} r={14} className="anno-number-bg" />
                <text
                  x={cx}
                  y={cy + 5}
                  textAnchor="middle"
                  className="anno-number-text"
                >
                  {n}
                </text>
                {a.text && (
                  <text x={cx + 18} y={cy + 4} className="anno-label">
                    {a.text}
                  </text>
                )}
              </g>
            )
          }
          case 'text': {
            const x = pctToX(a.x)
            const y = pctToY(a.y)
            const label = a.text || '文字'
            const w = Math.max(56, label.length * 12 + 16)
            return (
              <g key={a.id} {...common}>
                <rect
                  x={x}
                  y={y - 14}
                  width={w}
                  height={24}
                  rx={3}
                  className="anno-text-bg"
                />
                <text x={x + 8} y={y + 3} className="anno-text">
                  {label}
                </text>
              </g>
            )
          }
          case 'keypoint': {
            const cx = pctToX(a.x)
            const cy = pctToY(a.y)
            return (
              <g key={a.id} {...common}>
                <circle cx={cx} cy={cy} r={8} className="anno-key-outer" />
                <circle cx={cx} cy={cy} r={3.5} className="anno-key-inner" />
                {a.text && (
                  <text x={cx + 12} y={cy + 4} className="anno-label">
                    {a.text}
                  </text>
                )}
              </g>
            )
          }
          default:
            return null
        }
      })}
    </g>
  )
}
