import { Link } from 'react-router-dom'
import { LINE_NAME, LINE_OVERVIEW, processes } from '../data/processes'

export function HomePage() {
  return (
    <div className="page home">
      <header className="hero">
        <div className="hero__brand">
          <span className="hero__mark" aria-hidden="true">
            SOP
          </span>
          <div>
            <p className="hero__eyebrow">工厂生产作业标准工具</p>
            <h1 className="hero__title">工站 SOP</h1>
          </div>
        </div>
        <p className="hero__lead">
          按整条产线物料流向查阅标准作业：来料检 → 上料 → 装配/加工 → 过程检 → 包装入库。每道工序含目的、前置、逐步附图与质检点。
        </p>
        <div className="hero__meta">
          <span>{LINE_NAME}</span>
          <span>{processes.length} 道连贯工序</span>
          <span>工位首尾衔接</span>
        </div>
      </header>

      <section className="line-note" aria-label="产线说明">
        <p>{LINE_OVERVIEW}</p>
      </section>

      <section className="flow" aria-labelledby="flow-heading">
        <div className="section-head">
          <h2 id="flow-heading">产线工序流</h2>
          <p>从线首到线尾跟随物料；点选工位进入该站作业指导。</p>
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
          <p>每道工序标明上游来源与下游去向，保证产线连贯而非单机台孤立演示。</p>
        </div>
        <ul className="catalog__list">
          {processes.map((p) => (
            <li key={p.id}>
              <Link to={`/process/${p.id}`} className="catalog__item">
                <div className="catalog__left">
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
                </div>
                <div className="catalog__right">
                  <span className="tag">{p.skillLevel}</span>
                  <span className="tag tag--muted">{p.steps.length} 步</span>
                  <span className="catalog__cta">打开指导 →</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
