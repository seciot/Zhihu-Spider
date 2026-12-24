import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { APP_NAME } from '../brand'
import { ProcessAnnotationModal } from '../components/ProcessAnnotationModal'
import { StepIllustration } from '../components/Illustrations'
import { useSop } from '../state/SopStore'

export function ProcessPage() {
  const { id } = useParams<{ id: string }>()
  const { processes, getProcess, getProcessIndex } = useSop()
  const process = id ? getProcess(id) : undefined
  const [annotateOpen, setAnnotateOpen] = useState(false)

  if (!process) {
    return <Navigate to="/" replace />
  }

  const index = getProcessIndex(process.id)
  const prev = index > 0 ? processes[index - 1] : null
  const next = index < processes.length - 1 ? processes[index + 1] : null

  return (
    <div className="page process">
      <nav className="crumb" aria-label="面包屑">
        <Link to="/">{APP_NAME}</Link>
        <span>/</span>
        <span>
          第 {process.sequence} 站 · {process.name}
        </span>
      </nav>

      <header className="process__header">
        <div className="process__id-block">
          <span className="process__code">{process.code}</span>
          <span className="tag">第 {process.sequence} 站</span>
          <span className="tag">{process.skillLevel}</span>
          <span className="tag tag--muted">{process.revision}</span>
        </div>
        <div className="process__title-row">
          <h1>{process.name}</h1>
          <div className="process__actions">
            <button
              type="button"
              className="btn btn--ghost"
              data-annotate={process.id}
              onClick={() => setAnnotateOpen(true)}
            >
              图注弹窗
            </button>
            <Link className="btn btn--ghost" to={`/edit/${process.id}`}>
              编辑工序
            </Link>
            <Link className="btn btn--primary" to={`/print/${process.id}`}>
              打印工艺卡
            </Link>
          </div>
        </div>
        <p className="process__station">
          {process.station} · {process.line}
        </p>

        <div className="process__chain" aria-label="产线衔接">
          <div>
            <span className="process__chain-label">上游</span>
            <strong>{process.upstream}</strong>
          </div>
          <span className="process__chain-arrow" aria-hidden="true">
            →
          </span>
          <div>
            <span className="process__chain-label">本工位</span>
            <strong>{process.name}</strong>
          </div>
          <span className="process__chain-arrow" aria-hidden="true">
            →
          </span>
          <div>
            <span className="process__chain-label">下游</span>
            <strong>{process.downstream}</strong>
          </div>
        </div>

        <dl className="process__stats">
          <div>
            <dt>节拍</dt>
            <dd>{process.cycleTime}</dd>
          </div>
          <div>
            <dt>步骤</dt>
            <dd>{process.steps.length} 步</dd>
          </div>
          <div>
            <dt>质检点</dt>
            <dd>{process.qcPoints.length} 项</dd>
          </div>
          <div>
            <dt>责任人</dt>
            <dd>{process.owner}</dd>
          </div>
        </dl>
      </header>

      <section className="block" aria-labelledby="purpose">
        <h2 id="purpose">工序目的</h2>
        <p className="block__body">{process.purpose}</p>
      </section>

      <div className="split">
        <section className="block" aria-labelledby="prereq">
          <h2 id="prereq">前置条件</h2>
          <ul className="check-list">
            {process.prerequisites.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="block" aria-labelledby="gear">
          <h2 id="gear">工装 / 物料</h2>
          <div className="pill-groups">
            <div>
              <h3>工装工具</h3>
              <ul>
                {process.tools.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>物料</h3>
              <ul>
                {process.materials.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      <section className="block block--warn" aria-labelledby="safety">
        <h2 id="safety">安全与注意事项</h2>
        <div className="warn-grid">
          <div>
            <h3>安全</h3>
            <ul>
              {process.safety.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>作业注意</h3>
            <ul>
              {process.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="steps" aria-labelledby="steps-heading">
        <div className="section-head">
          <h2 id="steps-heading">作业步骤 · 附图指引</h2>
          <p>每步配示意图与图上注释。可用「图注弹窗」只改本工序附图注释，并单独打印。</p>
        </div>
        <ol className="steps__list">
          {process.steps.map((step, i) => (
            <li key={step.id} id={step.id} className="step">
              <div className="step__text">
                <div className="step__meta">
                  <span className="step__num">步骤 {String(i + 1).padStart(2, '0')}</span>
                  {step.durationHint && <span className="step__time">{step.durationHint}</span>}
                </div>
                <h3>{step.title}</h3>
                <p>{step.detail}</p>
              </div>
              <StepIllustration
                kind={step.illustration}
                title={step.title}
                callouts={step.callouts}
                annotations={step.annotations}
              />
            </li>
          ))}
        </ol>
      </section>

      <section className="block" aria-labelledby="qc">
        <h2 id="qc">质检点</h2>
        <div className="qc-table-wrap">
          <table className="qc-table">
            <thead>
              <tr>
                <th>检查项</th>
                <th>标准</th>
                <th>方法</th>
              </tr>
            </thead>
            <tbody>
              {process.qcPoints.map((q) => (
                <tr key={q.id}>
                  <td>{q.label}</td>
                  <td>{q.standard}</td>
                  <td>{q.method}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <nav className="pager" aria-label="产线相邻工位">
        {prev ? (
          <Link to={`/process/${prev.id}`} className="pager__link">
            <span>上一站 · 上游</span>
            <strong>
              {prev.code} {prev.name}
            </strong>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/process/${next.id}`} className="pager__link pager__link--next">
            <span>下一站 · 下游</span>
            <strong>
              {next.code} {next.name}
            </strong>
          </Link>
        ) : (
          <span />
        )}
      </nav>

      {annotateOpen && (
        <ProcessAnnotationModal
          key={process.id}
          processId={process.id}
          onClose={() => setAnnotateOpen(false)}
        />
      )}
    </div>
  )
}
