/** 聚合物标签工位：按项目、按选项隔离的工单与扫码记录 */

export type ScanVerdict = 'OK' | 'NG'

/** 与原程序「选项」菜单对应；custom 不套用扫码校验与保存规则 */
export type PolymerOptionId =
  | 'aggregate'
  | 'work-stat'
  | 'qingju'
  | 'uf45'
  | 'paper-tag'
  | 'custom'

export type PolymerOption = {
  id: PolymerOptionId
  name: string
  /** 是否套用：项目归属、IMEI 对照、去重保存、打印测试、允许单个重 */
  ruled: boolean
  hint: string
}

export type PolymerWorkOrderItem = {
  imei: string
  sn?: string
}

export type PolymerScanRecord = {
  id: string
  /** 去重键：优先 15 位 IMEI，否则为规范化扫码原文 */
  dataKey: string
  raw: string
  imei: string
  verdict: ScanVerdict
  reason: string
  scannedAt: string
  scanCount: number
}

export type PolymerProject = {
  id: string
  name: string
  workOrderNo: string
  workOrder: PolymerWorkOrderItem[]
  /** 各受规则约束的选项各自保存扫码，互不串记录 */
  scansByOption: Partial<Record<PolymerOptionId, PolymerScanRecord[]>>
}

export type CustomLabelDraft = {
  body: string
  showQr: boolean
  qrText: string
}

export type PolymerLabelState = {
  selectedProjectId: string
  selectedOptionId: PolymerOptionId
  projects: PolymerProject[]
  custom: CustomLabelDraft
  /** 各受规则选项是否允许单个号码重复保存；默认关闭 */
  allowSingleDupByOption: Partial<Record<PolymerOptionId, boolean>>
}

export type ScanApplyResult = {
  project: PolymerProject
  record: PolymerScanRecord
  replaced: boolean
  duplicated: boolean
  optionId: PolymerOptionId
}
