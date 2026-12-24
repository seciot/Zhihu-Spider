import { useId } from 'react'
import type { Annotation, IllustrationKind } from '../data/types'
import { AnnotationLayer } from './AnnotationLayer'

type Props = {
  kind: IllustrationKind
  title?: string
  callouts?: string[]
  annotations?: Annotation[]
  selectedId?: string | null
  interactive?: boolean
  onSelectAnnotation?: (id: string | null) => void
  hideCaption?: boolean
}

/** 产线作业指导示意图：工位衔接 + 安全色标注 + 可选图上注释 */
export function StepIllustration({
  kind,
  title,
  callouts = [],
  annotations = [],
  selectedId,
  interactive = false,
  onSelectAnnotation,
  hideCaption = false,
}: Props) {
  const uid = useId().replace(/:/g, '')
  const gridId = `grid-${uid}`
  return (
    <figure className="illustration">
      <div className="illustration__canvas" aria-hidden="true">
        <svg viewBox="0 0 480 280" role="img">
          <defs>
            <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.4"
                opacity="0.25"
              />
            </pattern>
          </defs>
          <rect width="480" height="280" fill={`url(#${gridId})`} className="illustration__grid" />
          {renderScene(kind)}
          <AnnotationLayer
            annotations={annotations}
            selectedId={selectedId}
            interactive={interactive}
            onSelect={onSelectAnnotation}
          />
        </svg>
      </div>
      {!hideCaption && (
        <figcaption className="illustration__caption">
          <span className="illustration__badge">附图指引</span>
          {title && <strong>{title}</strong>}
          {callouts.length > 0 && (
            <ul className="illustration__callouts">
              {callouts.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          )}
          {annotations.length > 0 && (
            <span className="illustration__anno-count">{annotations.length} 处图注</span>
          )}
        </figcaption>
      )}
    </figure>
  )
}

function renderScene(kind: IllustrationKind) {
  switch (kind) {
    case 'incoming-check':
      return (
        <g>
          <rect x="40" y="70" width="180" height="130" rx="6" className="illu-surface" />
          <rect x="60" y="95" width="80" height="60" rx="3" className="illu-box" />
          <text x="78" y="130" className="illu-label">
            来料
          </text>
          <circle cx="280" cy="120" r="44" className="illu-stroke" />
          <path d="M260 120 h40 M280 100 v40" className="illu-accent" strokeWidth="4" />
          <text x="248" y="190" className="illu-label">
            量具复核
          </text>
          <rect x="360" y="90" width="70" height="36" rx="4" className="illu-ok" />
          <text x="372" y="113" className="illu-label-sm">
            绿标
          </text>
          <text x="120" y="240" className="illu-label">
            线首闸门 · 合格才放行上线
          </text>
        </g>
      )
    case 'line-load':
      return (
        <g>
          <rect x="40" y="170" width="400" height="28" rx="4" className="illu-surface" />
          <circle cx="70" cy="184" r="10" className="illu-box" />
          <circle cx="410" cy="184" r="10" className="illu-box" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={90 + i * 80} y="80" width="56" height="70" rx="4" className="illu-box" />
              <text x={100 + i * 80} y="120" className="illu-label-sm">
                {['壳体', '螺钉', '密封', '线束'][i]}
              </text>
            </g>
          ))}
          <path d="M200 155 L240 170 L200 170 Z" className="illu-accent" />
          <text x="140" y="240" className="illu-label">
            线边上料 · 摆入待装位
          </text>
        </g>
      )
    case 'assemble':
      return (
        <g>
          <rect x="70" y="175" width="340" height="36" rx="4" className="illu-surface" />
          <text x="80" y="198" className="illu-label-sm">
            产线工装台
          </text>
          <path d="M130 175 V105 H350 V175" className="illu-stroke" fill="none" strokeWidth="3" />
          <rect x="180" y="115" width="120" height="40" rx="3" className="illu-box" />
          <text x="210" y="140" className="illu-label">
            模块
          </text>
          <circle cx="145" cy="175" r="8" className="illu-accent" />
          <circle cx="335" cy="175" r="8" className="illu-accent" />
          <text x="150" y="70" className="illu-label">
            定位合装 · 止口贴合
          </text>
        </g>
      )
    case 'machine':
      return (
        <g>
          <rect x="100" y="90" width="160" height="120" rx="6" className="illu-surface" />
          {[
            [125, 115, '①'],
            [215, 115, '③'],
            [125, 165, '②'],
            [215, 165, '④'],
          ].map(([x, y, n]) => (
            <g key={String(n)}>
              <circle cx={Number(x)} cy={Number(y)} r="16" className="illu-accent" />
              <text x={Number(x) - 6} y={Number(y) + 5} className="illu-label-sm">
                {n}
              </text>
            </g>
          ))}
          <path d="M300 80 l70 28 -12 22 -58 -22 z" className="illu-box" />
          <text x="300" y="155" className="illu-label">
            扭矩紧固
          </text>
          <text x="120" y="250" className="illu-label">
            加工动作 · 对角交叉达标
          </text>
        </g>
      )
    case 'process-qc':
      return (
        <g>
          <rect x="40" y="55" width="200" height="160" rx="8" className="illu-surface" />
          <rect x="58" y="75" width="164" height="90" rx="4" className="illu-box" />
          <path
            d="M75 140 L100 105 L125 128 L150 95 L175 122 L205 100"
            className="illu-accent"
            fill="none"
            strokeWidth="3"
          />
          <rect x="70" y="180" width="60" height="18" rx="3" className="illu-ok" />
          <text x="82" y="193" className="illu-label-sm">
            PASS
          </text>
          <rect x="280" y="70" width="140" height="130" rx="6" className="illu-stroke" fill="none" />
          <rect x="300" y="100" width="100" height="50" rx="3" className="illu-box" />
          <text x="318" y="130" className="illu-label-sm">
            夹具
          </text>
          <path d="M240 140 H275" className="illu-accent" strokeWidth="5" />
          <text x="120" y="250" className="illu-label">
            过程检闸门 · PASS 才包装
          </text>
        </g>
      )
    case 'pack':
      return (
        <g>
          <path d="M120 180 L240 120 L360 180 L240 240 Z" className="illu-surface" />
          <path d="M120 180 L240 240 L240 200 L120 140 Z" className="illu-box" />
          <path d="M360 180 L240 240 L240 200 L360 140 Z" className="illu-stroke" fill="none" />
          <rect x="200" y="150" width="80" height="40" rx="3" className="illu-accent" opacity="0.85" />
          <text x="212" y="175" className="illu-label-sm">
            成品
          </text>
          <text x="140" y="80" className="illu-label">
            线尾包装 · 扫码入库结线
          </text>
        </g>
      )
    case 'polymer-label':
      return (
        <g>
          <rect x="48" y="70" width="200" height="130" rx="10" className="illu-surface" />
          <text x="68" y="100" className="illu-label">
            MODE: PAPER55
          </text>
          <rect x="68" y="112" width="160" height="18" rx="2" className="illu-box" />
          <rect x="68" y="136" width="160" height="18" rx="2" className="illu-box" />
          <rect x="68" y="160" width="160" height="18" rx="2" className="illu-box" />
          <rect x="280" y="78" width="70" height="44" rx="4" className="illu-ok" />
          <text x="298" y="106" className="illu-label-sm">
            OK
          </text>
          <rect x="280" y="140" width="70" height="44" rx="4" className="illu-accent" />
          <text x="298" y="168" className="illu-label-sm">
            NG
          </text>
          <text x="360" y="108" className="illu-label-sm">
            对应
          </text>
          <text x="360" y="168" className="illu-label-sm">
            弹窗
          </text>
          <text x="90" y="240" className="illu-label">
            聚合物标签 · 按项目核对工单 IMEI
          </text>
        </g>
      )
    case 'handoff':
      return (
        <g>
          <rect x="50" y="95" width="110" height="90" rx="6" className="illu-surface" />
          <text x="70" y="145" className="illu-label">
            本工位
          </text>
          <path d="M175 140 H250" className="illu-accent" strokeWidth="6" />
          <polygon points="250,140 230,128 230,152" className="illu-accent" />
          <rect x="265" y="95" width="110" height="90" rx="6" className="illu-ok" opacity="0.9" />
          <text x="285" y="145" className="illu-label">
            下工位
          </text>
          <rect x="390" y="110" width="50" height="60" rx="3" className="illu-box" />
          <text x="398" y="145" className="illu-label-sm">
            卡
          </text>
          <text x="120" y="230" className="illu-label">
            扫码过站 · 流转卡随行
          </text>
        </g>
      )
    default:
      return null
  }
}
