import { useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { APP_NAME, APP_SUBTITLE, APP_TAGLINE } from '../brand'
import { ProcessAnnotationModal } from '../components/ProcessAnnotationModal'
import { useSop } from '../state/SopStore'

export function HomePage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const annotateId = searchParams.get('annotate')
  const { line, processes, updateLine, resetToSeed, exportJson, importJson, getProcess } = useSop()
  const fileRef = useRef<HTMLInputElement>(null)
  const [lineEditing, setLineEditing] = useState(false)
  const [lineName, setLineName] = useState(line.name)
  const [lineOverview, setLineOverview] = useState(line.overview)
  const [msg, setMsg] = useState('')

  const startLineEdit = () => {
    setLineName(line.name)
    setLineOverview(line.overview)
    setLineEditing(true)
  }

  const saveLine = () => {
    updateLine({ name: lineName.trim() || line.name, overview: lineOverview.trim() })
    setLineEditing(false)
    setMsg('产线信息已保存')
  }

  const handleNew = () => {
    navigate('/edit/new')
  }

  const handleExport = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sop-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMsg('已导出 JSON')
  }

  const handleImport = async (file: File) => {
    const text = await file.text()
    const result = importJson(text)
    setMsg(result.ok ? '导入成功' : `导入失败：${result.error}`)
  }

  const handleReset = () => {
    if (!window.confirm('恢复为出厂样例工序？当前本机编辑将被覆盖。')) return
    resetToSeed()
    setMsg('已恢复样例数据')
  }

  const openAnnotate = (id: string) => {
    const next = new URLSearchParams(searchParams)
    next.set('annotate', id)
    setSearchParams(next)
  }

  const closeAnnotate = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('annotate')
    setSearchParams(next, { replace: true })
  }

  return (
    <div className="page home">
      <header className="hero">
        <div className="hero__brand">
          <span className="hero__mark" aria-hidden="true">
            SOP
          </span>
          <div>
            <p className="hero__eyebrow">{APP_SUBTITLE}</p>
            <h1 className="hero__title">{APP_NAME}</h1>
          </div>
        </div>
        <p className="hero__lead">
          {APP_TAGLINE}
          。录入与编辑工序文案、在附图上标注箭头/序号/文字/关键点，并打印 A4 工艺卡。数据保存在本机浏览器，可导出备份。
        </p>
        <div className="hero__meta">
          <span>{line.name}</span>
          <span>{processes.length} 道工序</span>
          <span>可编辑 · 可注释 · 可打印</span>
        </div>
      </header>

      <div className="toolbar home-toolbar">
        <button type="button" className="btn btn--primary" onClick={handleNew}>
          新建工序
        </button>
        <Link className="btn btn--ghost" to="/print/all">
          打印全部工艺卡
        </Link>
        <button type="button" className="btn btn--ghost" onClick={startLineEdit}>
          编辑产线信息
        </button>
        <button type="button" className="btn btn--ghost" onClick={handleExport}>
          导出 JSON
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => fileRef.current?.click()}>
          导入 JSON
        </button>
        <button type="button" className="btn btn--ghost" onClick={handleReset}>
          恢复样例
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void handleImport(f)
            e.target.value = ''
          }}
        />
      </div>
      {msg && <p className="flash-msg">{msg}</p>}

      {lineEditing && (
        <section className="block line-edit" aria-label="编辑产线">
          <h2>产线信息</h2>
          <label className="form-block">
            产线名称
            <input value={lineName} onChange={(e) => setLineName(e.target.value)} />
          </label>
          <label className="form-block">
            产线说明
            <textarea
              rows={3}
              value={lineOverview}
              onChange={(e) => setLineOverview(e.target.value)}
            />
          </label>
          <div className="edit__actions">
            <button type="button" className="btn btn--ghost" onClick={() => setLineEditing(false)}>
              取消
            </button>
            <button type="button" className="btn btn--primary" onClick={saveLine}>
              保存产线
            </button>
          </div>
        </section>
      )}

      <section className="line-note" aria-label="产线说明">
        <p>{line.overview}</p>
      </section>

      <section className="flow" aria-labelledby="flow-heading">
        <div className="section-head">
          <h2 id="flow-heading">产线工序流</h2>
          <p>从线首到线尾跟随物料；点选工位进入作业指导，或进入编辑/打印。</p>
        </div>
        <ol className="flow__track">
          {processes.map((p, i) => (
            <li key={p.id} className="flow__node">
              <Link to={`/process/${p.id}`} className="flow__card">
                <span className="flow__index">{String(p.sequence).padStart(2, '0')}</span>
                <span className="flow__code">{p.code}</span>
                <strong className="flow__name">{p.name}</strong>
                <span className="flow__station">{p.station}</span>
                <span className="flow__time">{p.cycleTime}</span>
              </Link>
              {i < processes.length - 1 && (
                <span className="flow__arrow" aria-hidden="true">
                  →
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section className="catalog" aria-labelledby="catalog-heading">
        <div className="section-head">
          <h2 id="catalog-heading">工序列表</h2>
          <p>每道工序可单独弹窗编辑附图注释，并单独打印含附图与注释的工艺卡。</p>
        </div>
        <ul className="catalog__list">
          {processes.map((p) => (
            <li key={p.id}>
              <div className="catalog__item catalog__item--row">
                <Link to={`/process/${p.id}`} className="catalog__left">
                  <span className="catalog__code">
                    {p.code} · 第 {p.sequence} 站
                  </span>
                  <h3>{p.name}</h3>
                  <p>{p.purpose}</p>
                  <p className="catalog__flow">
                    <span>上游：{p.upstream}</span>
                    <span aria-hidden="true"> → </span>
                    <span>下游：{p.downstream}</span>
                  </p>
                </Link>
                <div className="catalog__right">
                  <span className="tag">{p.skillLevel}</span>
                  <span className="tag tag--muted">{p.steps.length} 步</span>
                  <span className="tag tag--muted">
                    {p.steps.reduce((n, s) => n + (s.annotations?.length ?? 0), 0)} 图注
                  </span>
                  <div className="catalog__links">
                    <Link to={`/process/${p.id}`}>查看</Link>
                    <button
                      type="button"
                      className="catalog__link-btn"
                      data-annotate={p.id}
                      onClick={() => openAnnotate(p.id)}
                    >
                      图注弹窗
                    </button>
                    <Link to={`/edit/${p.id}`}>编辑</Link>
                    <Link to={`/print/${p.id}`}>打印</Link>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {processes.length === 0 && (
          <p className="muted">
            暂无工序。点击「新建工序」开始录入，或「恢复样例」加载演示数据。
          </p>
        )}
      </section>

      {annotateId && getProcess(annotateId) && (
        <ProcessAnnotationModal
          key={annotateId}
          processId={annotateId}
          onClose={closeAnnotate}
        />
      )}
    </div>
  )
}
