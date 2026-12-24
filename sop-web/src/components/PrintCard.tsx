import { APP_NAME, APP_SUBTITLE } from '../brand'
import { useSop } from '../state/SopStore'
import { StepIllustration } from './Illustrations'

/** 单工序 A4 工艺卡：步骤 + 附图 + 注释。按 processId 读取，互不串数据。 */
export function PrintCard({ processId }: { processId: string }) {
  const { getProcess } = useSop()
  const process = getProcess(processId)
  if (!process) return null

  return (
    <article className="print-card" aria-label={`${process.code} ${process.name}`}>
      <header className="print-card__head">
        <div className="print-card__brand">
          <span className="print-card__mark">SOP</span>
          <div>
            <p className="print-card__app">
              {APP_NAME}
              <span className="print-card__app-sub"> · {APP_SUBTITLE}</span>
            </p>
            <p className="print-card__line">{process.line}</p>
            <h1>
              {process.code} · {process.name}
            </h1>
          </div>
        </div>
        <dl className="print-card__meta">
          <div>
            <dt>工位</dt>
            <dd>{process.station}</dd>
          </div>
          <div>
            <dt>第几站</dt>
            <dd>{process.sequence}</dd>
          </div>
          <div>
            <dt>节拍</dt>
            <dd>{process.cycleTime}</dd>
          </div>
          <div>
            <dt>技能</dt>
            <dd>{process.skillLevel}</dd>
          </div>
          <div>
            <dt>版本</dt>
            <dd>{process.revision}</dd>
          </div>
          <div>
            <dt>责任人</dt>
            <dd>{process.owner}</dd>
          </div>
        </dl>
        <p className="print-card__chain">
          上游：{process.upstream} → 本工位 → 下游：{process.downstream}
        </p>
      </header>

      <section className="print-card__block">
        <h2>工序目的</h2>
        <p>{process.purpose}</p>
      </section>

      <div className="print-card__two">
        <section className="print-card__block">
          <h2>前置条件</h2>
          <ul>
            {process.prerequisites.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="print-card__block">
          <h2>工装 / 物料</h2>
          <p>
            <strong>工装：</strong>
            {process.tools.join('、') || '—'}
          </p>
          <p>
            <strong>物料：</strong>
            {process.materials.join('、') || '—'}
          </p>
        </section>
      </div>

      <section className="print-card__block print-card__warn">
        <h2>安全与注意事项</h2>
        <p>
          <strong>安全：</strong>
          {process.safety.join('；') || '—'}
        </p>
        <p>
          <strong>注意：</strong>
          {process.notes.join('；') || '—'}
        </p>
      </section>

      <section className="print-card__steps">
        <h2>作业步骤 · 附图与注释</h2>
        <ol>
          {process.steps.map((step, i) => (
            <li key={step.id} className="print-step">
              <div className="print-step__text">
                <h3>
                  步骤 {String(i + 1).padStart(2, '0')} · {step.title}
                  {step.durationHint ? `（${step.durationHint}）` : ''}
                </h3>
                <p>{step.detail}</p>
                {(step.callouts?.length ?? 0) > 0 && (
                  <p className="print-step__callouts">要点：{step.callouts!.join(' · ')}</p>
                )}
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

      <section className="print-card__block">
        <h2>质检点</h2>
        <table className="print-qc">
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
      </section>

      <footer className="print-card__sign">
        <span>编制 / 日期：____________</span>
        <span>审核 / 日期：____________</span>
        <span>批准 / 日期：____________</span>
      </footer>
    </article>
  )
}
