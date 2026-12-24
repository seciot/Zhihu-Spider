import { Link, useSearchParams } from 'react-router-dom'
import { OptionLabelPreview } from '../components/PolymerLabelPreview'
import { getPolymerOption } from '../data/polymerSeed'
import type { PolymerOptionId } from '../data/polymerTypes'
import { usePolymer } from '../state/PolymerStore'

/** 受规则选项：打印测试。自定义：仅打印自定义内容，不走打印测试规则。 */
export function PolymerPrintTestPage() {
  const { selectedProject, selectedOptionId, custom } = usePolymer()
  const [params] = useSearchParams()
  const optionId = (params.get('option') as PolymerOptionId) || selectedOptionId
  const option = getPolymerOption(optionId) ?? getPolymerOption(selectedOptionId)!
  const isCustom = option.id === 'custom'

  return (
    <div className="print-root label-print-root">
      <div className="print-chrome no-print">
        <Link to="/polymer-label">← 返回聚合物标签</Link>
        <div className="print-chrome__actions">
          <button type="button" className="btn btn--primary" onClick={() => window.print()}>
            {isCustom ? '打印自定义' : '打印测试'}
          </button>
        </div>
      </div>
      <section className="label-print-sheet" aria-label={isCustom ? '自定义打印页' : '打印测试页'}>
        <header className="label-print-sheet__head no-print">
          <h1>{isCustom ? '自定义标签 · 打印' : `聚合物标签 · ${option.name} · 打印测试`}</h1>
          <p>
            {isCustom
              ? '自定义打印不套用扫码核对与打印测试规则，只输出当前自定义内容。'
              : '用于核对打印机出纸与当前选项版式。本页为测试打印，不写入扫码记录，不作为量产标签。'}
          </p>
          {!isCustom && <p>当前项目：{selectedProject?.name ?? '未选择'}</p>}
        </header>
        <OptionLabelPreview
          optionId={option.id}
          optionName={option.name}
          projectName={selectedProject?.name}
          custom={custom}
          testMark={!isCustom}
        />
      </section>
    </div>
  )
}
