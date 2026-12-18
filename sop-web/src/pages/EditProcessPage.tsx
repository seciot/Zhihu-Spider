import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { APP_NAME } from '../brand'
import { AnnotationEditor } from '../components/AnnotationEditor'
import { ILLUSTRATION_OPTIONS, SKILL_LEVELS } from '../data/types'
import type { IllustrationKind, Process, ProcessStep, QcPoint } from '../data/types'
import { useSop } from '../state/SopStore'

function linesToList(text: string) {
  return text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
}

function listToLines(list: string[]) {
  return list.join('\n')
}

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function blankProcess(lineName: string, sequence: number): Process {
  const stepId = uid('step')
  return {
    id: uid('proc'),
    code: `SOP-A${String(sequence).padStart(2, '0')}`,
    name: '新工序',
    station: `工位 ${sequence}`,
    line: lineName,
    sequence,
    upstream: '',
    downstream: '',
    cycleTime: '—',
    skillLevel: '初级',
    purpose: '',
    prerequisites: [],
    tools: [],
    materials: [],
    safety: [],
    notes: [],
    steps: [
      {
        id: stepId,
        title: '步骤 1',
        detail: '',
        illustration: 'handoff',
        callouts: [],
        annotations: [],
      },
    ],
    qcPoints: [],
    revision: 'Rev.A / 草稿',
    owner: '',
  }
}

export function EditProcessPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { line, processes, getProcess, upsertProcess, deleteProcess } = useSop()
  const isNew = id === 'new'

  const [draft, setDraft] = useState<Process | null>(null)
  const [isDraftNew, setIsDraftNew] = useState(false)
  const [activeStepId, setActiveStepId] = useState<string | null>(null)
  const [savedFlash, setSavedFlash] = useState(false)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    if (!id) return
    if (id === 'new') {
      const blank = blankProcess(line.name, processes.length + 1)
      setDraft(blank)
      setIsDraftNew(true)
      setMissing(false)
      setActiveStepId(blank.steps[0]?.id ?? null)
      return
    }
    const existing = getProcess(id)
    if (existing) {
      setDraft(structuredClone(existing))
      setIsDraftNew(false)
      setMissing(false)
      setActiveStepId(existing.steps[0]?.id ?? null)
    } else {
      setDraft(null)
      setMissing(true)
    }
    // 仅随路由 id 重载，避免保存后 store 更新冲掉未保存编辑
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (missing) {
    return <Navigate to="/" replace />
  }

  if (!draft) {
    return (
      <div className="page">
        <p>加载中…</p>
      </div>
    )
  }

  const patch = (partial: Partial<Process>) => setDraft({ ...draft, ...partial })

  const activeStep = draft.steps.find((s) => s.id === activeStepId) ?? draft.steps[0]

  const updateStep = (stepId: string, partial: Partial<ProcessStep>) => {
    setDraft({
      ...draft,
      steps: draft.steps.map((s) => (s.id === stepId ? { ...s, ...partial } : s)),
    })
  }

  const addStep = () => {
    const step: ProcessStep = {
      id: uid('step'),
      title: `步骤 ${draft.steps.length + 1}`,
      detail: '',
      illustration: 'handoff',
      callouts: [],
      annotations: [],
    }
    setDraft({ ...draft, steps: [...draft.steps, step] })
    setActiveStepId(step.id)
  }

  const removeStep = (stepId: string) => {
    if (draft.steps.length <= 1) {
      window.alert('至少保留一个步骤')
      return
    }
    if (!window.confirm('删除该步骤及其图注？')) return
    const next = draft.steps.filter((s) => s.id !== stepId)
    setDraft({ ...draft, steps: next })
    setActiveStepId(next[0]?.id ?? null)
  }

  const moveStep = (stepId: string, dir: -1 | 1) => {
    const idx = draft.steps.findIndex((s) => s.id === stepId)
    const j = idx + dir
    if (idx < 0 || j < 0 || j >= draft.steps.length) return
    const next = [...draft.steps]
    ;[next[idx], next[j]] = [next[j], next[idx]]
    setDraft({ ...draft, steps: next })
  }

  const addQc = () => {
    const q: QcPoint = {
      id: uid('qc'),
      label: '新检查项',
      standard: '',
      method: '',
    }
    setDraft({ ...draft, qcPoints: [...draft.qcPoints, q] })
  }

  const save = () => {
    upsertProcess(draft)
    setIsDraftNew(false)
    setSavedFlash(true)
    window.setTimeout(() => setSavedFlash(false), 1800)
    if (isNew || isDraftNew) {
      navigate(`/edit/${draft.id}`, { replace: true })
    }
  }

  const handleDelete = () => {
    if (isDraftNew) {
      navigate('/')
      return
    }
    if (!window.confirm(`确定删除工序「${draft.name}」？此操作不可撤销。`)) return
    deleteProcess(draft.id)
    navigate('/')
  }

  return (
    <div className="page edit">
      <nav className="crumb" aria-label="面包屑">
        <Link to="/">{APP_NAME}</Link>
        <span>/</span>
        <Link to={`/process/${draft.id}`}>{draft.name}</Link>
        <span>/</span>
        <span>编辑</span>
      </nav>

      <header className="edit__header">
        <div>
          <h1>编辑工序</h1>
          <p>修改文案、步骤与附图注释后点「保存」。数据保存在本机浏览器。</p>
        </div>
        <div className="edit__actions">
          {savedFlash && <span className="edit__saved">已保存</span>}
          <Link className="btn btn--ghost" to={`/process/${draft.id}`}>
            预览
          </Link>
          <Link className="btn btn--ghost" to={`/print/${draft.id}`}>
            打印预览
          </Link>
          <button type="button" className="btn btn--primary" onClick={save}>
            保存
          </button>
        </div>
      </header>

      <section className="block" aria-labelledby="meta-h">
        <h2 id="meta-h">基本信息</h2>
        <div className="form-grid">
          <label>
            工序编码
            <input value={draft.code} onChange={(e) => patch({ code: e.target.value })} />
          </label>
          <label>
            工序名称
            <input value={draft.name} onChange={(e) => patch({ name: e.target.value })} />
          </label>
          <label>
            工位
            <input value={draft.station} onChange={(e) => patch({ station: e.target.value })} />
          </label>
          <label>
            序号
            <input
              type="number"
              min={1}
              value={draft.sequence}
              onChange={(e) => patch({ sequence: Number(e.target.value) || 1 })}
            />
          </label>
          <label>
            节拍
            <input value={draft.cycleTime} onChange={(e) => patch({ cycleTime: e.target.value })} />
          </label>
          <label>
            技能等级
            <select
              value={draft.skillLevel}
              onChange={(e) =>
                patch({ skillLevel: e.target.value as Process['skillLevel'] })
              }
            >
              {SKILL_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            上游
            <input value={draft.upstream} onChange={(e) => patch({ upstream: e.target.value })} />
          </label>
          <label>
            下游
            <input
              value={draft.downstream}
              onChange={(e) => patch({ downstream: e.target.value })}
            />
          </label>
          <label>
            版本
            <input value={draft.revision} onChange={(e) => patch({ revision: e.target.value })} />
          </label>
          <label>
            责任人
            <input value={draft.owner} onChange={(e) => patch({ owner: e.target.value })} />
          </label>
        </div>
        <label className="form-block">
          工序目的
          <textarea
            rows={3}
            value={draft.purpose}
            onChange={(e) => patch({ purpose: e.target.value })}
          />
        </label>
      </section>

      <div className="split">
        <section className="block">
          <h2>前置条件（每行一项）</h2>
          <textarea
            rows={5}
            value={listToLines(draft.prerequisites)}
            onChange={(e) => patch({ prerequisites: linesToList(e.target.value) })}
          />
        </section>
        <section className="block">
          <h2>工装工具（每行一项）</h2>
          <textarea
            rows={5}
            value={listToLines(draft.tools)}
            onChange={(e) => patch({ tools: linesToList(e.target.value) })}
          />
        </section>
      </div>

      <div className="split">
        <section className="block">
          <h2>物料（每行一项）</h2>
          <textarea
            rows={4}
            value={listToLines(draft.materials)}
            onChange={(e) => patch({ materials: linesToList(e.target.value) })}
          />
        </section>
        <section className="block">
          <h2>安全注意（每行一项）</h2>
          <textarea
            rows={4}
            value={listToLines(draft.safety)}
            onChange={(e) => patch({ safety: linesToList(e.target.value) })}
          />
        </section>
      </div>

      <section className="block">
        <h2>作业注意（每行一项）</h2>
        <textarea
          rows={3}
          value={listToLines(draft.notes)}
          onChange={(e) => patch({ notes: linesToList(e.target.value) })}
        />
      </section>

      <section className="block steps-edit" aria-labelledby="steps-edit-h">
        <div className="section-head section-head--row">
          <div>
            <h2 id="steps-edit-h">作业步骤与附图注释</h2>
            <p>选中步骤编辑文案；在右侧附图上打箭头、序号、文字框、关键点。</p>
          </div>
          <button type="button" className="btn btn--primary" onClick={addStep}>
            添加步骤
          </button>
        </div>

        <div className="steps-edit__layout">
          <ul className="steps-edit__nav">
            {draft.steps.map((s, i) => (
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
                  <em>{s.annotations?.length ?? 0} 注</em>
                </button>
              </li>
            ))}
          </ul>

          {activeStep && (
            <div className="steps-edit__panel">
              <div className="steps-edit__toolbar">
                <button type="button" className="btn btn--ghost" onClick={() => moveStep(activeStep.id, -1)}>
                  上移
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => moveStep(activeStep.id, 1)}>
                  下移
                </button>
                <button
                  type="button"
                  className="btn btn--danger"
                  onClick={() => removeStep(activeStep.id)}
                >
                  删除步骤
                </button>
              </div>

              <div className="form-grid">
                <label>
                  步骤标题
                  <input
                    value={activeStep.title}
                    onChange={(e) => updateStep(activeStep.id, { title: e.target.value })}
                  />
                </label>
                <label>
                  建议时长
                  <input
                    value={activeStep.durationHint ?? ''}
                    onChange={(e) => updateStep(activeStep.id, { durationHint: e.target.value })}
                    placeholder="如：约 90 秒"
                  />
                </label>
                <label>
                  附图模板
                  <select
                    value={activeStep.illustration}
                    onChange={(e) =>
                      updateStep(activeStep.id, {
                        illustration: e.target.value as IllustrationKind,
                      })
                    }
                  >
                    {ILLUSTRATION_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="form-block">
                步骤说明
                <textarea
                  rows={4}
                  value={activeStep.detail}
                  onChange={(e) => updateStep(activeStep.id, { detail: e.target.value })}
                />
              </label>

              <label className="form-block">
                要点标签（逗号或换行分隔）
                <textarea
                  rows={2}
                  value={(activeStep.callouts ?? []).join('，')}
                  onChange={(e) =>
                    updateStep(activeStep.id, {
                      callouts: e.target.value
                        .split(/[,，\n]/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </label>

              <h3 className="steps-edit__anno-title">附图注释</h3>
              <AnnotationEditor
                kind={activeStep.illustration}
                title={activeStep.title}
                callouts={activeStep.callouts}
                annotations={activeStep.annotations ?? []}
                onChange={(annotations) => updateStep(activeStep.id, { annotations })}
              />
            </div>
          )}
        </div>
      </section>

      <section className="block" aria-labelledby="qc-edit-h">
        <div className="section-head section-head--row">
          <h2 id="qc-edit-h">质检点</h2>
          <button type="button" className="btn btn--ghost" onClick={addQc}>
            添加质检点
          </button>
        </div>
        <div className="qc-edit-list">
          {draft.qcPoints.map((q, i) => (
            <div key={q.id} className="qc-edit-row">
              <label>
                检查项
                <input
                  value={q.label}
                  onChange={(e) => {
                    const next = [...draft.qcPoints]
                    next[i] = { ...q, label: e.target.value }
                    patch({ qcPoints: next })
                  }}
                />
              </label>
              <label>
                标准
                <input
                  value={q.standard}
                  onChange={(e) => {
                    const next = [...draft.qcPoints]
                    next[i] = { ...q, standard: e.target.value }
                    patch({ qcPoints: next })
                  }}
                />
              </label>
              <label>
                方法
                <input
                  value={q.method}
                  onChange={(e) => {
                    const next = [...draft.qcPoints]
                    next[i] = { ...q, method: e.target.value }
                    patch({ qcPoints: next })
                  }}
                />
              </label>
              <button
                type="button"
                className="btn btn--danger"
                onClick={() =>
                  patch({ qcPoints: draft.qcPoints.filter((x) => x.id !== q.id) })
                }
              >
                删
              </button>
            </div>
          ))}
          {draft.qcPoints.length === 0 && <p className="muted">暂无质检点，可点击添加。</p>}
        </div>
      </section>

      <div className="edit__footer">
        <button type="button" className="btn btn--danger" onClick={handleDelete}>
          删除整道工序
        </button>
        <button type="button" className="btn btn--primary" onClick={save}>
          保存工序
        </button>
      </div>
    </div>
  )
}
