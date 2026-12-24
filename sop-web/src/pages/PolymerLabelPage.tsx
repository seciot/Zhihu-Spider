import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { APP_NAME } from '../brand'
import { OptionLabelPreview } from '../components/PolymerLabelPreview'
import { getPolymerOption, POLYMER_OPTIONS, POLYMER_PROCESS_ID } from '../data/polymerSeed'
import type { PolymerOptionId } from '../data/polymerTypes'
import { scannedOkCount, workOrderText } from '../lib/polymerScan'
import { usePolymer } from '../state/PolymerStore'

type DialogState = {
  verdict: 'OK' | 'NG'
  title: string
  body: string
}

function formatTime(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('zh-CN', { hour12: false })
}

export function PolymerLabelPage() {
  const {
    projects,
    selectedProject,
    selectedProjectId,
    selectedOptionId,
    optionScans,
    allowSingleDup,
    custom,
    selectProject,
    selectOption,
    setAllowSingleDup,
    addProject,
    scan,
    replaceWorkOrder,
    updateCustom,
    resetPolymerSeed,
  } = usePolymer()
  const option = getPolymerOption(selectedOptionId) ?? POLYMER_OPTIONS[0]
  const inputRef = useRef<HTMLInputElement>(null)
  const [scanValue, setScanValue] = useState('')
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const [woEditing, setWoEditing] = useState(false)
  const [woText, setWoText] = useState('')
  const [msg, setMsg] = useState('')
  const [newProjectName, setNewProjectName] = useState('')

  useEffect(() => {
    if (option.ruled) inputRef.current?.focus()
  }, [selectedProjectId, selectedOptionId, dialog, option.ruled])

  if (!selectedProject) {
    return (
      <div className="page">
        <p>暂无项目，请先新建项目。</p>
      </div>
    )
  }

  const okImeis = new Set(optionScans.filter((s) => s.verdict === 'OK').map((s) => s.dataKey))

  const submitScan = (raw: string) => {
    const result = scan(raw)
    setScanValue('')
    if ('error' in result) {
      setDialog({ verdict: 'NG', title: '扫码 NG', body: result.error })
      return
    }
    const { record, replaced, duplicated } = result
    let extra = ''
    if (replaced) extra = ` 同一数据已覆盖为最后一次（第 ${record.scanCount} 次扫入）。`
    if (duplicated) extra = ' 已允许单个重，本条作为新记录保存。'
    setDialog({
      verdict: record.verdict,
      title: record.verdict === 'OK' ? '扫码 OK' : '扫码 NG',
      body: `${record.imei || raw}：${record.reason}。${extra}`,
    })
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    submitScan(scanValue)
  }

  const startWoEdit = () => {
    setWoText(workOrderText(selectedProject.workOrder))
    setWoEditing(true)
  }

  const saveWo = () => {
    const result = replaceWorkOrder(woText)
    if (!result.ok) {
      setMsg(result.error)
      return
    }
    setWoEditing(false)
    setMsg(`工单已更新，共 ${result.count} 条 IMEI（仅作用于当前项目）`)
  }

  const handleAddProject = () => {
    const name = newProjectName.trim()
    if (!name) {
      setMsg('请填写项目名称')
      return
    }
    addProject(name)
    setNewProjectName('')
    setMsg(`已新建项目「${name}」，扫码数据将保存在该项目下`)
  }

  const handleReset = () => {
    if (!window.confirm('恢复聚合物标签样例项目与工单？当前扫码记录将被清空。')) return
    resetPolymerSeed()
    setMsg('已恢复样例项目')
  }

  return (
    <div className="page polymer">
      <nav className="crumb" aria-label="面包屑">
        <Link to="/">{APP_NAME}</Link>
        <span>/</span>
        <span>聚合物标签</span>
      </nav>

      <header className="polymer__head">
        <div>
          <p className="hero__eyebrow">包装工位</p>
          <h1>聚合物标签 · 扫码核对</h1>
          <p className="polymer__lead">
            选项中除「自定义」外，均按当前项目保存扫码：与工单 IMEI 对应为 OK，对不上为 NG
            并弹窗。默认禁止重复保存、同一数据保留最后一次；勾选「允许单个重」后允许单个号码重复保存。
          </p>
        </div>
        <div className="process__actions">
          <Link className="btn btn--ghost" to={`/process/${POLYMER_PROCESS_ID}`}>
            作业指导
          </Link>
          {option.ruled ? (
            <Link className="btn btn--primary" to={`/polymer-label/print-test?option=${option.id}`}>
              打印测试
            </Link>
          ) : (
            <Link className="btn btn--primary" to="/polymer-label/print-test?option=custom">
              打印自定义
            </Link>
          )}
        </div>
      </header>

      {msg && <p className="flash-msg">{msg}</p>}

      <section className="block" aria-labelledby="opt-heading">
        <h2 id="opt-heading">选项</h2>
        <div className="polymer__options" role="tablist" aria-label="聚合物标签选项">
          {POLYMER_OPTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === option.id}
              className={`polymer__option${item.id === option.id ? ' is-active' : ''}${
                item.ruled ? '' : ' polymer__option--custom'
              }`}
              onClick={() => selectOption(item.id as PolymerOptionId)}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p className="muted">{option.hint}</p>
      </section>

      {option.ruled ? (
        <>
          <section className="block polymer__project" aria-labelledby="proj-heading">
            <h2 id="proj-heading">项目</h2>
            <div className="polymer__project-row">
              <label className="form-block">
                当前项目
                <select
                  value={selectedProjectId}
                  onChange={(e) => selectProject(e.target.value)}
                  aria-label="选择项目"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}（{p.workOrderNo}）
                    </option>
                  ))}
                </select>
              </label>
              <label className="form-block">
                新建项目
                <input
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="例如 PAPER55 返工"
                />
              </label>
              <button type="button" className="btn btn--ghost" onClick={handleAddProject}>
                添加项目
              </button>
              <button type="button" className="btn btn--ghost" onClick={handleReset}>
                恢复样例
              </button>
            </div>
            <label className="polymer__dup">
              <input
                type="checkbox"
                checked={allowSingleDup}
                onChange={(e) => setAllowSingleDup(e.target.checked)}
              />
              允许单个重
            </label>
            <p className="muted">
              {allowSingleDup
                ? '已允许单个重：同一号码再次扫入会再保存一条。'
                : '未勾选：禁止重复保存，同一数据只保留最后一次。'}
            </p>
            <p className="muted">
              当前工单 {selectedProject.workOrderNo} · 工单 {selectedProject.workOrder.length} 条 ·
              本选项已存扫码 {optionScans.length} 条 · OK{' '}
              {scannedOkCount(selectedProject, option.id)} 条
            </p>
          </section>

          <div className="split polymer__work">
            <section className="block" aria-labelledby="scan-heading">
              <h2 id="scan-heading">扫码</h2>
              <form className="polymer__scan" onSubmit={onSubmit}>
                <label className="form-block">
                  扫码枪输入（回车确认）
                  <input
                    ref={inputRef}
                    value={scanValue}
                    onChange={(e) => setScanValue(e.target.value)}
                    placeholder="扫描或粘贴 IMEI"
                    autoComplete="off"
                    aria-label="扫码输入"
                  />
                </label>
                <button type="submit" className="btn btn--primary">
                  确认扫码
                </button>
              </form>
              <p className="muted">
                样例请用虚构号，例如本项目 OK：
                {selectedProject.workOrder[0]?.imei ?? '（请先录入工单）'}
                ；跨项目或未知号为 NG。
              </p>
            </section>

            <section className="block" aria-labelledby="label-heading">
              <h2 id="label-heading">标签预览</h2>
              <OptionLabelPreview
                optionId={option.id}
                optionName={option.name}
                projectName={selectedProject.name}
                custom={custom}
              />
            </section>
          </div>

          <section className="block" aria-labelledby="wo-heading">
            <div className="polymer__section-head">
              <h2 id="wo-heading">当前项目工单</h2>
              <button type="button" className="btn btn--ghost" onClick={startWoEdit}>
                编辑工单 IMEI
              </button>
            </div>
            {woEditing ? (
              <div>
                <label className="form-block">
                  每行一条：IMEI 或 IMEI,SN。只更新当前项目。
                  <textarea rows={8} value={woText} onChange={(e) => setWoText(e.target.value)} />
                </label>
                <div className="edit__actions">
                  <button type="button" className="btn btn--ghost" onClick={() => setWoEditing(false)}>
                    取消
                  </button>
                  <button type="button" className="btn btn--primary" onClick={saveWo}>
                    保存工单
                  </button>
                </div>
              </div>
            ) : (
              <div className="qc-table-wrap">
                <table className="qc-table">
                  <thead>
                    <tr>
                      <th>IMEI</th>
                      <th>SN</th>
                      <th>核对</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedProject.workOrder.map((row) => (
                      <tr key={row.imei}>
                        <td>{row.imei}</td>
                        <td>{row.sn ?? '—'}</td>
                        <td>{okImeis.has(row.imei) ? '已扫 OK' : '未扫'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {selectedProject.workOrder.length === 0 && (
                  <p className="muted">本项目尚未录入工单 IMEI，扫码将全部判为 NG。</p>
                )}
              </div>
            )}
          </section>

          <section className="block" aria-labelledby="scan-list-heading">
            <h2 id="scan-list-heading">本项目 · {option.name} 扫码记录</h2>
            <p className="muted">
              仅显示「{selectedProject.name}」下当前选项。
              {allowSingleDup ? ' 允许单个重，重复号码会留下多条。' : ' 同一数据只保留最后一次。'}
            </p>
            <div className="qc-table-wrap">
              <table className="qc-table">
                <thead>
                  <tr>
                    <th>数据</th>
                    <th>结果</th>
                    <th>扫码时间</th>
                    <th>扫入次数</th>
                    <th>说明</th>
                  </tr>
                </thead>
                <tbody>
                  {optionScans.map((row) => (
                    <tr
                      key={row.id || `${row.dataKey}-${row.scannedAt}`}
                      className={row.verdict === 'OK' ? 'poly-row--ok' : 'poly-row--ng'}
                    >
                      <td>{row.dataKey}</td>
                      <td>
                        <strong>{row.verdict}</strong>
                      </td>
                      <td>{formatTime(row.scannedAt)}</td>
                      <td>{row.scanCount}</td>
                      <td>{row.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {optionScans.length === 0 && <p className="muted">本选项尚无扫码记录。</p>}
            </div>
          </section>
        </>
      ) : (
        <section className="block" aria-labelledby="custom-heading">
          <h2 id="custom-heading">自定义标签</h2>
          <p className="muted">
            自定义不套用项目归属、IMEI 对照、OK/NG 弹窗、去重保存、允许单个重与打印测试规则。内容单独保存，可直接打印。
          </p>
          <div className="split polymer__work">
            <div>
              <label className="form-block">
                正文
                <textarea
                  rows={5}
                  value={custom.body}
                  onChange={(e) => updateCustom({ body: e.target.value })}
                />
              </label>
              <label className="polymer__dup">
                <input
                  type="checkbox"
                  checked={custom.showQr}
                  onChange={(e) => updateCustom({ showQr: e.target.checked })}
                />
                打印二维码
              </label>
              {custom.showQr && (
                <label className="form-block">
                  二维码内容（留空则用正文）
                  <input
                    value={custom.qrText}
                    onChange={(e) => updateCustom({ qrText: e.target.value })}
                  />
                </label>
              )}
            </div>
            <OptionLabelPreview
              optionId="custom"
              optionName="自定义"
              custom={custom}
            />
          </div>
        </section>
      )}

      {dialog && (
        <div className="modal-backdrop" role="presentation">
          <div
            className={`modal modal--${dialog.verdict === 'OK' ? 'ok' : 'ng'}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="scan-dialog-title"
          >
            <h2 id="scan-dialog-title">{dialog.title}</h2>
            <p>{dialog.body}</p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setDialog(null)}
              autoFocus
            >
              确定
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
