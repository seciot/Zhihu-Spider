import type {
  CustomLabelDraft,
  PolymerLabelState,
  PolymerOption,
  PolymerProject,
  PolymerWorkOrderItem,
} from './polymerTypes'

/** 虚构 IMEI，仅用于演示，禁止写入真实产线号码 */
function items(imeis: string[]): PolymerWorkOrderItem[] {
  return imeis.map((imei, i) => ({
    imei,
    sn: `SN-DEMO-${String(i + 1).padStart(3, '0')}`,
  }))
}

/**
 * 选项来自现有标签程序菜单「选项」。
 * 自定义除外：其余选项一律套用项目归属、IMEI 对照、去重保存与打印测试。
 */
export const POLYMER_OPTIONS: PolymerOption[] = [
  {
    id: 'aggregate',
    name: '聚合标签',
    ruled: true,
    hint: '扫码 IMEI 须与当前项目工单对应',
  },
  {
    id: 'work-stat',
    name: '工单统计',
    ruled: true,
    hint: '按当前项目工单核对扫码并保留最后一次',
  },
  {
    id: 'qingju',
    name: '青桔标签',
    ruled: true,
    hint: '扫码数据写入当前项目，对不上工单为 NG',
  },
  {
    id: 'uf45',
    name: 'UF45B单标',
    ruled: true,
    hint: '单只 IMEI 与工单对应才 OK',
  },
  {
    id: 'paper-tag',
    name: 'Paper Tag',
    ruled: true,
    hint: '聚合物标签（PAPER55 规格贴），按项目扫码核对',
  },
  {
    id: 'custom',
    name: '自定义',
    ruled: false,
    hint: '自由排版打印，不套用 IMEI 对照与扫码保存规则',
  },
]

export const RULED_OPTION_IDS = POLYMER_OPTIONS.filter((o) => o.ruled).map((o) => o.id)

export function getPolymerOption(id: string): PolymerOption | undefined {
  return POLYMER_OPTIONS.find((o) => o.id === id)
}

export const SEED_POLYMER_PROJECTS: PolymerProject[] = [
  {
    id: 'proj-paper55-a',
    name: 'PAPER55 聚合物电池',
    workOrderNo: 'DEMO-WO-PAPER55-A',
    workOrder: items([
      '860000000000101',
      '860000000000102',
      '860000000000103',
      '860000000000104',
      '860000000000105',
      '860000000000106',
    ]),
    scansByOption: {},
  },
  {
    id: 'proj-paper55-b',
    name: 'PAPER55 试产批次',
    workOrderNo: 'DEMO-WO-PAPER55-B',
    workOrder: items([
      '860000000000201',
      '860000000000202',
      '860000000000203',
      '860000000000204',
    ]),
    scansByOption: {},
  },
]

export const SEED_CUSTOM_DRAFT: CustomLabelDraft = {
  body: '自定义样例 201-2',
  showQr: false,
  qrText: '',
}

export const SEED_POLYMER_STATE: PolymerLabelState = {
  selectedProjectId: SEED_POLYMER_PROJECTS[0].id,
  selectedOptionId: 'paper-tag',
  projects: SEED_POLYMER_PROJECTS,
  custom: SEED_CUSTOM_DRAFT,
  allowSingleDupByOption: {},
}

export const POLYMER_PROCESS_ID = 'polymer-label'
