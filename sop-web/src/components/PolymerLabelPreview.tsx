import type { CustomLabelDraft, PolymerOptionId } from '../data/polymerTypes'

/** 聚合物标签预览：按 PAPER55 规格贴版式（用户所称聚合物标签） */
export function PolymerLabelPreview({
  testMark = false,
  projectName,
}: {
  testMark?: boolean
  projectName?: string
}) {
  return (
    <article className="poly-label" aria-label="聚合物标签预览">
      {testMark && <p className="poly-label__test">打印测试 · 非正式量产</p>}
      <h2 className="poly-label__mode">MODE: PAPER55</h2>
      <table className="poly-label__spec">
        <tbody>
          <tr>
            <td>Voltage: 1.5v</td>
            <td>Capacity: 55mA</td>
          </tr>
          <tr>
            <td>Current: 19µA</td>
            <td>Valid time: 100days</td>
          </tr>
          <tr>
            <td>Size: 72*64*1mm</td>
            <td>Standard: GB4943</td>
          </tr>
          <tr>
            <td>Quantity: 10pcs</td>
            <td>Weight: 45g</td>
          </tr>
        </tbody>
      </table>
      <div className="poly-label__ops">
        <p>Operation method:</p>
        <p>Cut off the ears,and the device can be powered on.</p>
        <p>Once powered on,it cannot be turned off.</p>
        <p>The working time is 40 to 100 days.</p>
      </div>
      <footer className="poly-label__foot">
        <span>CTN.NO: DEMO-0001</span>
        <span>Made in China</span>
      </footer>
      {projectName && <p className="poly-label__project">项目：{projectName}</p>}
    </article>
  )
}

export function CustomLabelPreview({
  draft,
}: {
  draft: CustomLabelDraft
}) {
  return (
    <article className="poly-label poly-label--custom" aria-label="自定义标签预览">
      <p className="poly-label__test">自定义 · 不套用扫码规则</p>
      <p className="poly-label__custom-body">{draft.body || '（空白）'}</p>
      {draft.showQr && (
        <p className="poly-label__custom-qr">二维码：{draft.qrText.trim() || draft.body || '—'}</p>
      )}
    </article>
  )
}

export function OptionLabelPreview({
  optionId,
  optionName,
  projectName,
  custom,
  testMark = false,
}: {
  optionId: PolymerOptionId
  optionName: string
  projectName?: string
  custom: CustomLabelDraft
  testMark?: boolean
}) {
  if (optionId === 'custom') {
    return <CustomLabelPreview draft={custom} />
  }
  if (optionId === 'paper-tag') {
    return <PolymerLabelPreview testMark={testMark} projectName={projectName} />
  }
  return (
    <article className="poly-label poly-label--generic" aria-label={`${optionName}预览`}>
      {testMark && <p className="poly-label__test">打印测试 · 非正式量产</p>}
      <h2 className="poly-label__mode">{optionName}</h2>
      <p>聚合物标签工位选项</p>
      {projectName && <p className="poly-label__project">项目：{projectName}</p>}
      <p className="muted">扫码 IMEI 须与本项目工单对应。</p>
    </article>
  )
}
