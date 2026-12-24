import { useEffect, useId, useState } from 'react'
import type { Annotation, Process } from '../data/types'
import { useSop } from '../state/SopStore'
import { AnnotationEditor } from './AnnotationEditor'
import { PrintCard } from './PrintCard'

type Props = {
  processId: string
  onClose: () => void
}

function cloneSteps(process: Process): Record<string, Annotation[]> {
  const map: Record<string, Annotation[]> = {}
  for (const step of process.steps) {
    map[step.id] = structuredClone(step.annotations ?? [])
  }
  return map
}

/**
 * 单工序图注弹窗：只读写传入的 processId。
 * 切换工序会整窗重挂，草稿与打印预览都不会串到另一道工序。
 */
export function ProcessAnnotationModal({ processId, onClose }: Props) {
  const titleId = useId()
  const { getProcess, upsertProcess } = useSop()
  const process = getProcess(processId)

  const [activeStepId, setActiveStepId] = useState<string | null>(
    process?.steps[0]?.id ?? null,
  )
  const [drafts, setDrafts] = useState<Record<string, Annotation[]>>(() =>
    process ? cloneSteps(process) : {},
  )
  const [view, setView] = useState<'edit' | 'print'>('edit')
  const [savedFlash, setSavedFlash] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      document.body.classList.remove('print-from-anno-modal')
    }
  }, [onClose])

  if (!process) return null

  const activeStep = process.steps.find((s) => s.id === activeStepId) ?? process.steps[0]
  const activeAnnotations = activeStep ? (drafts[activeStep.id] ?? []) : []

  const persistDrafts = () => {
    upsertProcess({
      ...process,
      steps: process.steps.map((s) => ({
        ...s,
        annotations: structuredClone(drafts[s.id] ?? []),
      })),
    })
  }

  const handleSave = () => {
    persistDrafts()
    setSavedFlash(true)
    window.setTimeout(() => setSavedFlash(false), 1600)
  }

  const handlePrint = () => {
    persistDrafts()
    document.body.classList.add('print-from-anno-modal')
    const cleanup = () => {
      document.body.classList.remove('print-from-anno-modal')
      window.removeEventListener('afterprint', cleanup)
    }
    window.addEventListener('afterprint', cleanup)
    window.print()
  }

  const annoCount = process.steps.reduce(
    (n, s) => n + (drafts[s.id]?.length ?? 0),
    0,
  )

  return (
    <div
      className="anno-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-process-id={process.id}
    >
      <button
        type="button"
        className="anno-modal__backdrop no-print"
        aria-label="关闭弹窗"
        onClick={onClose}
      />
      <div className="anno-modal__panel no-print">
        <header className="anno-modal__head">
          <div>
            <p className="anno-modal__kicker">
              {process.code} · 第 {process.sequence} 站
            </p>
            <h2 id={titleId}>编辑附图注释 · {process.name}</h2>
            <p className="anno-modal__hint">
              仅编辑本工序图注。保存与打印不会影响其他工序。当前 {annoCount} 处图注。
            </p>
          </div>
          <div className="anno-modal__actions">
            {savedFlash && <span className="edit__saved">已保存</span>}
            <button
              type="button"
              className={view === 'edit' ? 'btn btn--primary' : 'btn btn--ghost'}
              onClick={() => setView('edit')}
            >
              编辑图注
            </button>
            <button
              type="button"
              className={view === 'print' ? 'btn btn--primary' : 'btn btn--ghost'}
              onClick={() => {
                persistDrafts()
                setView('print')
              }}
            >
              打印预览
            </button>
            <button type="button" className="btn btn--primary" onClick={handlePrint}>
              打印本工序
            </button>
            <button type="button" className="btn btn--ghost" onClick={handleSave}>
              保存
            </button>
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              关闭
            </button>
          </div>
        </header>

        {view === 'edit' && (
          <div className="anno-modal__body steps-edit__layout">
            <ul className="steps-edit__nav">
              {process.steps.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    className={
                      s.id === activeStep?.id
                        ? 'steps-edit__nav-btn steps-edit__nav-btn--active'
                        : 'steps-edit__nav-btn'
                    }
                    onClick={() => setActiveStepId(s.id)}
                  >
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    <strong>{s.title || '未命名'}</strong>
                    <em>{drafts[s.id]?.length ?? 0} 注</em>
                  </button>
                </li>
              ))}
            </ul>

            {activeStep && (
              <div className="steps-edit__panel">
                <p className="anno-modal__step-title">
                  {activeStep.title}
                  {activeStep.durationHint ? ` · ${activeStep.durationHint}` : ''}
                </p>
                <p className="muted">{activeStep.detail}</p>
                <AnnotationEditor
                  key={`${process.id}-${activeStep.id}`}
                  kind={activeStep.illustration}
                  title={activeStep.title}
                  callouts={activeStep.callouts}
                  annotations={activeAnnotations}
                  onChange={(annotations) =>
                    setDrafts((prev) => ({ ...prev, [activeStep.id]: annotations }))
                  }
                />
              </div>
            )}
          </div>
        )}

        {view === 'print' && (
          <div className="anno-modal__print-preview">
            <PrintCard processId={process.id} />
          </div>
        )}
      </div>

      {/* 仅本工序工艺卡参与弹窗内打印 */}
      <div className="anno-modal__print-sheet" aria-hidden="true">
        <PrintCard processId={process.id} />
      </div>
    </div>
  )
}
