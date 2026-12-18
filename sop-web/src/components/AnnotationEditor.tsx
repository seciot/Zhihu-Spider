import { useCallback, useRef, useState, type MouseEvent } from 'react'
import type { Annotation, AnnotationKind } from '../data/types'
import { ANNOTATION_KIND_LABELS } from '../data/types'
import { StepIllustration } from './Illustrations'

type Props = {
  kind: Parameters<typeof StepIllustration>[0]['kind']
  title?: string
  callouts?: string[]
  annotations: Annotation[]
  onChange: (next: Annotation[]) => void
}

const TOOLS: AnnotationKind[] = ['arrow', 'number', 'text', 'keypoint']

function uid() {
  return `anno-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function nextNumber(list: Annotation[]) {
  const nums = list.filter((a) => a.kind === 'number').map((a) => a.number ?? 0)
  return (nums.length ? Math.max(...nums) : 0) + 1
}

/** 附图注释编辑器：选工具 → 点击放置 → 编辑属性 */
export function AnnotationEditor({
  kind,
  title,
  callouts,
  annotations,
  onChange,
}: Props) {
  const [tool, setTool] = useState<AnnotationKind | 'select'>('select')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [arrowPending, setArrowPending] = useState(false)
  const arrowStart = useRef<{ x: number; y: number } | null>(null)
  const canvasRef = useRef<HTMLDivElement>(null)

  const selected = annotations.find((a) => a.id === selectedId) ?? null

  const toPct = useCallback((clientX: number, clientY: number) => {
    const el = canvasRef.current
    if (!el) return { x: 0, y: 0 }
    const rect = el.getBoundingClientRect()
    const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))
    const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100))
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }
  }, [])

  const handleCanvasClick = (e: MouseEvent<HTMLDivElement>) => {
    if (tool === 'select') {
      setSelectedId(null)
      return
    }

    const { x, y } = toPct(e.clientX, e.clientY)

    if (tool === 'arrow') {
      if (!arrowStart.current) {
        arrowStart.current = { x, y }
        setArrowPending(true)
        return
      }
      const start = arrowStart.current
      arrowStart.current = null
      setArrowPending(false)
      const anno: Annotation = {
        id: uid(),
        kind: 'arrow',
        x: start.x,
        y: start.y,
        x2: x,
        y2: y,
        text: '',
      }
      onChange([...annotations, anno])
      setSelectedId(anno.id)
      setTool('select')
      return
    }

    const base: Annotation = {
      id: uid(),
      kind: tool,
      x,
      y,
      text: tool === 'text' ? '标注文字' : tool === 'keypoint' ? '关键点' : '',
      number: tool === 'number' ? nextNumber(annotations) : undefined,
    }
    onChange([...annotations, base])
    setSelectedId(base.id)
    setTool('select')
  }

  const patchSelected = (patch: Partial<Annotation>) => {
    if (!selectedId) return
    onChange(annotations.map((a) => (a.id === selectedId ? { ...a, ...patch } : a)))
  }

  const removeSelected = () => {
    if (!selectedId) return
    onChange(annotations.filter((a) => a.id !== selectedId))
    setSelectedId(null)
  }

  const clearAll = () => {
    if (!annotations.length) return
    if (!window.confirm('清空本步骤全部注释？')) return
    onChange([])
    setSelectedId(null)
  }

  return (
    <div className="anno-editor">
      <div className="anno-toolbar" role="toolbar" aria-label="注释工具">
        <button
          type="button"
          className={tool === 'select' ? 'anno-tool anno-tool--active' : 'anno-tool'}
          onClick={() => {
            setTool('select')
            arrowStart.current = null
            setArrowPending(false)
          }}
        >
          选择
        </button>
        {TOOLS.map((t) => (
          <button
            key={t}
            type="button"
            className={tool === t ? 'anno-tool anno-tool--active' : 'anno-tool'}
            onClick={() => {
              setTool(t)
              arrowStart.current = null
              setArrowPending(false)
              setSelectedId(null)
            }}
          >
            {ANNOTATION_KIND_LABELS[t]}
          </button>
        ))}
        <button type="button" className="anno-tool anno-tool--danger" onClick={clearAll}>
          清空
        </button>
      </div>

      <p className="anno-hint">
        {tool === 'select' && '点击图上注释可选中；或切换工具后点击放置。'}
        {tool === 'arrow' &&
          (arrowPending ? '再点一次确定箭头终点。' : '先点起点，再点终点放置箭头。')}
        {tool === 'number' && '点击附图放置序号标记。'}
        {tool === 'text' && '点击附图放置文字框。'}
        {tool === 'keypoint' && '点击附图放置关键点。'}
      </p>

      <div
        ref={canvasRef}
        className={`anno-canvas-wrap${tool !== 'select' ? ' anno-canvas-wrap--draw' : ''}`}
        onClick={handleCanvasClick}
      >
        <StepIllustration
          kind={kind}
          title={title}
          callouts={callouts}
          annotations={annotations}
          selectedId={selectedId}
          interactive
          onSelectAnnotation={(id) => {
            setSelectedId(id)
            setTool('select')
          }}
          hideCaption
        />
      </div>

      {selected && (
        <div className="anno-props">
          <h4>
            编辑 · {ANNOTATION_KIND_LABELS[selected.kind]}
          </h4>
          <div className="anno-props__grid">
            {(selected.kind === 'text' ||
              selected.kind === 'keypoint' ||
              selected.kind === 'arrow' ||
              selected.kind === 'number') && (
              <label>
                文字
                <input
                  type="text"
                  value={selected.text ?? ''}
                  onChange={(e) => patchSelected({ text: e.target.value })}
                  placeholder="可选说明"
                />
              </label>
            )}
            {selected.kind === 'number' && (
              <label>
                序号
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={selected.number ?? 1}
                  onChange={(e) => patchSelected({ number: Number(e.target.value) || 1 })}
                />
              </label>
            )}
            <label>
              X%
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={selected.x}
                onChange={(e) => patchSelected({ x: Number(e.target.value) })}
              />
            </label>
            <label>
              Y%
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={selected.y}
                onChange={(e) => patchSelected({ y: Number(e.target.value) })}
              />
            </label>
            {selected.kind === 'arrow' && (
              <>
                <label>
                  终点 X%
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={selected.x2 ?? selected.x}
                    onChange={(e) => patchSelected({ x2: Number(e.target.value) })}
                  />
                </label>
                <label>
                  终点 Y%
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={selected.y2 ?? selected.y}
                    onChange={(e) => patchSelected({ y2: Number(e.target.value) })}
                  />
                </label>
              </>
            )}
          </div>
          <button type="button" className="btn btn--danger" onClick={removeSelected}>
            删除此注释
          </button>
        </div>
      )}

      <p className="anno-count">已保存 {annotations.length} 个注释到本步骤</p>
    </div>
  )
}
