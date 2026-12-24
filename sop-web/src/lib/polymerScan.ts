import type {
  PolymerOptionId,
  PolymerProject,
  PolymerScanRecord,
  PolymerWorkOrderItem,
  ScanApplyResult,
  ScanVerdict,
} from '../data/polymerTypes'

/** 扫码规范化：去空白；若含 15 位数字则取该段作为 IMEI 键 */
export function extractScanKey(raw: string): string {
  const trimmed = raw.trim()
  const match = trimmed.match(/\d{15}/)
  return match ? match[0] : trimmed
}

export function parseWorkOrderText(text: string): PolymerWorkOrderItem[] {
  const seen = new Set<string>()
  const items: PolymerWorkOrderItem[] = []
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const parts = trimmed.split(/[,，\t]/).map((s) => s.trim()).filter(Boolean)
    const imei = extractScanKey(parts[0] ?? '')
    if (!imei || seen.has(imei)) continue
    seen.add(imei)
    items.push({ imei, sn: parts[1] })
  }
  return items
}

export function workOrderText(items: PolymerWorkOrderItem[]): string {
  return items.map((it) => (it.sn ? `${it.imei},${it.sn}` : it.imei)).join('\n')
}

function findWorkOrder(project: PolymerProject, key: string): PolymerWorkOrderItem | undefined {
  return project.workOrder.find((row) => extractScanKey(row.imei) === key)
}

export function judgeScan(
  project: PolymerProject,
  raw: string,
): { key: string; verdict: ScanVerdict; reason: string; imei: string } {
  const key = extractScanKey(raw)
  if (!key) {
    return { key: '', verdict: 'NG', reason: '扫码内容为空', imei: '' }
  }
  const hit = findWorkOrder(project, key)
  if (hit) {
    return {
      key,
      verdict: 'OK',
      reason: `与工单 ${project.workOrderNo} 的 IMEI 对应`,
      imei: hit.imei,
    }
  }
  return {
    key,
    verdict: 'NG',
    reason: `扫码数据与项目「${project.name}」工单 IMEI 不对应`,
    imei: key,
  }
}

/**
 * 写入当前项目扫码记录。
 * 同一 dataKey 只保留一条；再次扫到时覆盖为最后一次，禁止重复保存。
 */
export function scansOf(project: PolymerProject, optionId: PolymerOptionId): PolymerScanRecord[] {
  return project.scansByOption[optionId] ?? []
}

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

/** 关闭「允许单个重」时，同一 dataKey 只留最后一次 */
export function collapseLastByKey(scans: PolymerScanRecord[]): PolymerScanRecord[] {
  const last = new Map<string, PolymerScanRecord>()
  for (const row of scans) {
    const prev = last.get(row.dataKey)
    if (!prev || row.scannedAt >= prev.scannedAt) last.set(row.dataKey, row)
  }
  return [...last.values()].sort((a, b) => (a.scannedAt < b.scannedAt ? 1 : -1))
}

export function applyScan(
  project: PolymerProject,
  optionId: PolymerOptionId,
  raw: string,
  allowSingleDup: boolean,
  now = new Date(),
): ScanApplyResult {
  const judged = judgeScan(project, raw)
  const current = scansOf(project, optionId)
  const existing = current.find((s) => s.dataKey === judged.key)
  const record: PolymerScanRecord = {
    id: uid('scan'),
    dataKey: judged.key,
    raw: raw.trim(),
    imei: judged.imei,
    verdict: judged.verdict,
    reason: judged.reason,
    scannedAt: now.toISOString(),
    scanCount: allowSingleDup ? 1 : (existing?.scanCount ?? 0) + 1,
  }
  let scans: PolymerScanRecord[]
  let replaced = false
  let duplicated = false
  if (allowSingleDup) {
    scans = [record, ...current]
    duplicated = Boolean(existing)
  } else if (existing) {
    scans = current.map((s) => (s.dataKey === judged.key ? record : s))
    replaced = true
  } else {
    scans = [record, ...current]
  }
  return {
    project: {
      ...project,
      scansByOption: { ...project.scansByOption, [optionId]: scans },
    },
    record,
    replaced,
    duplicated,
    optionId,
  }
}

export function scannedOkCount(project: PolymerProject, optionId: PolymerOptionId): number {
  return scansOf(project, optionId).filter((s) => s.verdict === 'OK').length
}
