import { Link, Navigate, useParams } from 'react-router-dom'
import { PrintCard } from '../components/PrintCard'
import { useSop } from '../state/SopStore'

/** A4 打印友好工艺卡：步骤 + 附图 + 注释 */
export function PrintPage() {
  const { id } = useParams<{ id: string }>()
  const { line, processes, getProcess } = useSop()

  if (id === 'all') {
    return (
      <div className="print-root">
        <div className="print-chrome no-print">
          <Link to="/">← 返回首页</Link>
          <button type="button" className="btn btn--primary" onClick={() => window.print()}>
            打印全部工序（A4）
          </button>
        </div>
        {processes.map((p) => (
          <PrintCard key={p.id} processId={p.id} />
        ))}
        <p className="print-footer-note no-print">
          {line.name} · 共 {processes.length} 道工序 · 建议纵向 A4
        </p>
      </div>
    )
  }

  const process = id ? getProcess(id) : undefined
  if (!process) return <Navigate to="/" replace />

  return (
    <div className="print-root">
      <div className="print-chrome no-print">
        <Link to={`/process/${process.id}`}>← 返回工序</Link>
        <div className="print-chrome__actions">
          <Link className="btn btn--ghost" to="/print/all">
            打印全部
          </Link>
          <button type="button" className="btn btn--primary" onClick={() => window.print()}>
            打印本页（A4）
          </button>
        </div>
      </div>
      <PrintCard processId={process.id} />
    </div>
  )
}
