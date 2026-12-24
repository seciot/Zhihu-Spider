import type { LineMeta, Process } from './types'

export const SEED_LINE: LineMeta = {
  name: 'A 线 · 精密组件装配产线',
  overview:
    '本样例按整条产线物料流向编排，非离散单机台演示。各工位首尾衔接：合格物料放行后上线，装配加工完成后过程检拦截不良，合格品再进入包装入库与聚合物标签扫码核对。可编辑工序文案、附图注释，并打印工艺卡。',
}

/** 初始样例：5 道连贯工序；部分步骤预置示范注释 */
export const SEED_PROCESSES: Process[] = [
  {
    id: 'incoming',
    code: 'SOP-A01',
    name: '来料检',
    station: '线首 · IQC 工位',
    line: SEED_LINE.name,
    sequence: 1,
    upstream: '仓库收货 / 供应商送货',
    downstream: '线边上料工位',
    cycleTime: '3–5 分钟 / 批次',
    skillLevel: '中级',
    purpose:
      '在物料进入产线前完成身份、外观与关键尺寸确认，只允许合格批次放行至线边，防止不良流入后续上料与装配。',
    prerequisites: [
      '本批次送货单、采购单、物料标签已齐套',
      '检验台与量具在校准有效期内',
      '线边红色隔离区空闲，可接收不合格品',
    ],
    tools: ['数显卡尺', '通止规', '白光检验台灯', '不合格红色托盘', '绿标打印机'],
    materials: ['待检外协件 / 原材料', '检验记录单', 'IQC 合格 / 不合格标签'],
    safety: ['锋利边角件戴防护手套', '静电敏感器件开封前腕带接地'],
    notes: [
      '未贴 IQC 绿标的物料禁止进入上料工位',
      '批次性缺陷立即停检，并通知仓库与供应商管理',
      '检验完成须在 MES / 流转卡登记放行结论，方可推送线边',
    ],
    steps: [
      {
        id: 'in-1',
        title: '收货核单',
        detail:
          '对照送货单核对物料编码、规格、数量与供应商批次号。一致后方可开封；保留内包装标识并拍照，作为产线追溯起点。',
        durationHint: '约 1 分钟',
        illustration: 'incoming-check',
        callouts: ['编码一致', '保留原标签'],
        annotations: [
          {
            id: 'in-1-a1',
            kind: 'number',
            x: 18,
            y: 28,
            number: 1,
            text: '核单',
          },
          {
            id: 'in-1-a2',
            kind: 'arrow',
            x: 35,
            y: 45,
            x2: 52,
            y2: 40,
            text: '对照单据',
          },
          {
            id: 'in-1-a3',
            kind: 'keypoint',
            x: 80,
            y: 36,
            text: '绿标区',
          },
        ],
      },
      {
        id: 'in-2',
        title: '外观与关键尺寸',
        detail:
          '白光下抽检毛刺、锈蚀、变形与丝印；卡尺 / 通止规复核关键尺寸。超差件入红托盘，不得混入合格流向。',
        durationHint: '约 2–3 分钟',
        illustration: 'incoming-check',
        callouts: ['白光抽检', '通止规判定'],
        annotations: [
          {
            id: 'in-2-a1',
            kind: 'text',
            x: 55,
            y: 22,
            text: '量具复核点',
          },
          {
            id: 'in-2-a2',
            kind: 'keypoint',
            x: 58,
            y: 43,
            text: '卡尺',
          },
        ],
      },
      {
        id: 'in-3',
        title: '放行至线边',
        detail:
          '合格批次贴 IQC 绿标，连同流转卡推送「线边上料」缓存位；不合格批次入隔离区并触发 MRB。产线从此工位开始接收物料。',
        illustration: 'handoff',
        callouts: ['绿标放行', '推送上料位'],
        annotations: [
          {
            id: 'in-3-a1',
            kind: 'arrow',
            x: 30,
            y: 50,
            x2: 55,
            y2: 50,
            text: '过站',
          },
          {
            id: 'in-3-a2',
            kind: 'number',
            x: 70,
            y: 35,
            number: 1,
            text: '下工位',
          },
        ],
      },
    ],
    qcPoints: [
      {
        id: 'in-q1',
        label: '物料身份',
        standard: '编码 / 批次 / 数量与单据 100% 一致',
        method: '目视 + 扫码',
      },
      {
        id: 'in-q2',
        label: '关键尺寸',
        standard: '图纸公差内，通止规可过可止',
        method: '卡尺 / 通止规',
      },
      {
        id: 'in-q3',
        label: '放行状态',
        standard: '仅绿标批次可进入上料工位',
        method: '标签 + 流转卡',
      },
    ],
    revision: 'Rev.C / 2025-11',
    owner: '质量部 · 王磊',
  },
  {
    id: 'loading',
    code: 'SOP-A02',
    name: '上料',
    station: '工位 1 · 线边上料',
    line: SEED_LINE.name,
    sequence: 2,
    upstream: '来料检（须 IQC 绿标）',
    downstream: '装配 / 加工工位',
    cycleTime: '2 分钟 / 套',
    skillLevel: '初级',
    purpose:
      '将 IQC 合格物料按工单 BOM 分拣上线，摆入线边料位与工装，保证装配加工工位节拍内一次取齐，不断线、不错料。',
    prerequisites: [
      '上游来料检已放行，物料带 IQC 绿标',
      '工单已下发，BOM 版本与产品型号一致',
      '线边料架、防静电料盒清洁可用',
    ],
    tools: ['配料看板 / 工单扫码枪', '防静电镊子', '套料周转箱', '料位标识牌'],
    materials: ['IQC 合格壳体、紧固件、密封圈、线束', '工单流转卡'],
    safety: ['防静电台接地后操作敏感器件', '小零件禁止散落通道与传送带'],
    notes: [
      '无绿标物料一律退回线首 IQC，不得私自上线',
      '一套一箱，箱外贴工单号；缺料挂黄牌停上料',
      '上料完成扫码过站后，方可被装配工位拉动',
    ],
    steps: [
      {
        id: 'ld-1',
        title: '确认上游放行',
        detail:
          '扫码工单，核对型号与 BOM。检查料箱 IQC 绿标与批次号；无绿标立即退回来料检，不进入分拣。',
        illustration: 'line-load',
        callouts: ['查绿标', '扫码工单'],
        annotations: [
          {
            id: 'ld-1-a1',
            kind: 'number',
            x: 22,
            y: 30,
            number: 1,
            text: '壳体',
          },
          {
            id: 'ld-1-a2',
            kind: 'text',
            x: 40,
            y: 68,
            text: '传送带方向',
          },
        ],
      },
      {
        id: 'ld-2',
        title: '按 BOM 分拣上线',
        detail:
          '按配料清单从左到右取料：大件入周转箱定位槽，紧固件分格，易损件防静电袋封装。料位置于装配工位左侧「待装位」。',
        illustration: 'line-load',
        callouts: ['左到右取料', '待装位摆放'],
        annotations: [
          {
            id: 'ld-2-a1',
            kind: 'arrow',
            x: 20,
            y: 40,
            x2: 75,
            y2: 40,
            text: '左→右',
          },
        ],
      },
      {
        id: 'ld-3',
        title: '过站移交装配',
        detail:
          '对照清单点数无误后贴流转卡，扫码过站至「装配/加工」。看板显示待装数量，供下游拉动。',
        illustration: 'handoff',
        callouts: ['点数复核', '扫码过站'],
      },
    ],
    qcPoints: [
      {
        id: 'ld-q1',
        label: '上料资格',
        standard: '仅使用 IQC 绿标物料',
        method: '标签目视',
      },
      {
        id: 'ld-q2',
        label: '套料完整',
        standard: 'BOM 行项目数量与实物一致',
        method: '点数 + 扫码',
      },
    ],
    revision: 'Rev.B / 2025-10',
    owner: '生产部 · 陈敏',
  },
  {
    id: 'assemble',
    code: 'SOP-A03',
    name: '装配 / 加工',
    station: '工位 2–3 · 主装与紧固',
    line: SEED_LINE.name,
    sequence: 3,
    upstream: '上料工位（套料齐全）',
    downstream: '过程检工位',
    cycleTime: '6 分钟 / 台',
    skillLevel: '中级',
    purpose:
      '按工艺顺序完成定位合装、连接与规定扭矩紧固，形成可进入过程检的在制品；本工位是产线价值创造的核心环节。',
    prerequisites: [
      '上游上料已过站，套料与流转卡在有效状态',
      '扭矩扳手当日点检合格，工装定位销完好',
      '过程检工位可接收在制品（缓存未满）',
    ],
    tools: ['定位夹具', '扭矩扳手', '电动起子', '装配示意图', '螺纹胶'],
    materials: ['上料套件', '指定型号螺纹胶', '清洁无尘布'],
    safety: ['合盖前确认手指离开合模区', '电动工具戴护目镜', '螺纹胶按 MSDS 通风使用'],
    notes: [
      '严禁跳步；对角交叉紧固，扭矩以工艺卡为准',
      '发现滑牙、压线立即停线，不良品走返修支线，不得流入过程检冒充合格',
      '装配完成必须扫码过站，过程检只接收本工位过站产品',
    ],
    steps: [
      {
        id: 'as-1',
        title: '从待装位取套定位',
        detail:
          '从上游「待装位」取一套料，下壳体放入夹具至定位销到位。模块按「左电源 / 右传感」放入，止口贴合无翘边。',
        illustration: 'assemble',
        callouts: ['待装位取料', '定位销到位'],
        annotations: [
          {
            id: 'as-1-a1',
            kind: 'keypoint',
            x: 30,
            y: 62,
            text: '定位销',
          },
          {
            id: 'as-1-a2',
            kind: 'keypoint',
            x: 70,
            y: 62,
            text: '定位销',
          },
          {
            id: 'as-1-a3',
            kind: 'text',
            x: 42,
            y: 18,
            text: '止口贴合无翘边',
          },
        ],
      },
      {
        id: 'as-2',
        title: '连接与走线',
        detail:
          '按色标对接连接器至咔嗒锁止；线束沿线槽布置，不得压线。此步完成电气通路，供下游过程检通电验证。',
        illustration: 'assemble',
        callouts: ['色标对接', '禁止压线'],
      },
      {
        id: 'as-3',
        title: '对角紧固（加工）',
        detail:
          '涂指定螺纹胶后按①③②④对角紧固至规定扭矩，点检记号笔标记。紧固即本产线「加工」动作，决定结构强度。',
        durationHint: '约 90 秒',
        illustration: 'machine',
        callouts: ['对角①③②④', '扭矩达标'],
        annotations: [
          {
            id: 'as-3-a1',
            kind: 'arrow',
            x: 58,
            y: 28,
            x2: 70,
            y2: 42,
            text: '扭矩扳手',
          },
          {
            id: 'as-3-a2',
            kind: 'number',
            x: 26,
            y: 38,
            number: 1,
          },
          {
            id: 'as-3-a3',
            kind: 'number',
            x: 44,
            y: 38,
            number: 3,
          },
          {
            id: 'as-3-a4',
            kind: 'number',
            x: 26,
            y: 55,
            number: 2,
          },
          {
            id: 'as-3-a5',
            kind: 'number',
            x: 44,
            y: 55,
            number: 4,
          },
        ],
      },
      {
        id: 'as-4',
        title: '合盖过站至过程检',
        detail:
          '合上上盖，检查缝隙均匀。扫码写入装配工号与时间，将在制品推入过程检入口缓存，完成向下游移交。',
        illustration: 'handoff',
        callouts: ['缝隙自检', '推入过程检'],
      },
    ],
    qcPoints: [
      {
        id: 'as-q1',
        label: '扭矩',
        standard: 'M3：0.6±0.05 N·m；M4：1.2±0.1 N·m',
        method: '扭矩扳手读数',
      },
      {
        id: 'as-q2',
        label: '连接器',
        standard: '锁扣到位，无虚插',
        method: '手感 + 目视',
      },
      {
        id: 'as-q3',
        label: '过站移交',
        standard: '扫码成功且过程检缓存接收',
        method: 'MES 过站',
      },
    ],
    revision: 'Rev.D / 2025-12',
    owner: '工艺部 · 刘洋',
  },
  {
    id: 'ipqc',
    code: 'SOP-A04',
    name: '过程检',
    station: '工位 4 · IPQC / 功能检',
    line: SEED_LINE.name,
    sequence: 4,
    upstream: '装配 / 加工工位',
    downstream: '包装入库工位',
    cycleTime: '3 分钟 / 台',
    skillLevel: '中级',
    purpose:
      '在包装前对在制品做功能与外观过程检验，拦截装配不良；合格品放行包装，不合格品回流返修，避免不良出货。',
    prerequisites: [
      '产品已从装配工位扫码过站',
      '测试夹具与上位机版本已确认，校准件当日点检合格',
      '返修支线与黄标物料区可用',
    ],
    tools: ['测试夹具', '上位机', '标准校准件', '检验台灯', '条码枪'],
    materials: ['装配完成的在制品', 'PASS 绿标 / FAIL 黄标'],
    safety: ['通电前确认夹具接地', '禁止带电插拔主电源连接器'],
    notes: [
      '过程检是产线质量闸门：无 PASS 标不得进入包装入库',
      '连续 3 台失败立即停线通知装配与工艺',
      '测试数据自动上传，禁止手改；失败品走返修后再从过程检重检',
    ],
    steps: [
      {
        id: 'ip-1',
        title: '接收入口在制品',
        detail:
          '从装配出口缓存取件，确认流转卡与序列号。装入测试夹具至限位，扫码绑定；型号不匹配不得开测。',
        illustration: 'process-qc',
        callouts: ['接装配出口', '型号匹配'],
        annotations: [
          {
            id: 'ip-1-a1',
            kind: 'arrow',
            x: 48,
            y: 50,
            x2: 62,
            y2: 50,
            text: '装夹',
          },
          {
            id: 'ip-1-a2',
            kind: 'keypoint',
            x: 70,
            y: 42,
            text: '夹具限位',
          },
        ],
      },
      {
        id: 'ip-2',
        title: '功能过程测试',
        detail:
          '启动自动序列：上电自检 → 通信握手 → 传感器比对 → 保护功能。观察波形，中途不得断电拔件。',
        durationHint: '约 90 秒',
        illustration: 'process-qc',
        callouts: ['勿中断', '观察波形'],
        annotations: [
          {
            id: 'ip-2-a1',
            kind: 'text',
            x: 18,
            y: 20,
            text: '观察波形区',
          },
          {
            id: 'ip-2-a2',
            kind: 'number',
            x: 18,
            y: 68,
            number: 1,
            text: 'PASS',
          },
        ],
      },
      {
        id: 'ip-3',
        title: '外观复核与分流',
        detail:
          '功能 PASS 后做六面外观快检；合格贴 PASS 绿标推送包装入口。FAIL 贴黄标入返修支线，并开不良票反馈装配工位。',
        illustration: 'handoff',
        callouts: ['PASS→包装', 'FAIL→返修'],
      },
    ],
    qcPoints: [
      {
        id: 'ip-q1',
        label: '通信与固件',
        standard: '握手成功，版本匹配',
        method: '上位机自动判定',
      },
      {
        id: 'ip-q2',
        label: '传感器精度',
        standard: '偏差 ≤ 规格 ±2%',
        method: '与校准件比对',
      },
      {
        id: 'ip-q3',
        label: '放行闸门',
        standard: '仅 PASS 绿标可进入包装入库',
        method: '标签 + MES',
      },
    ],
    revision: 'Rev.C / 2025-11',
    owner: '质量部 · 赵晴',
  },
  {
    id: 'pack',
    code: 'SOP-A05',
    name: '包装入库',
    station: '线尾 · 包装与入库',
    line: SEED_LINE.name,
    sequence: 5,
    upstream: '过程检（须 PASS 绿标）',
    downstream: '聚合物标签工位',
    cycleTime: '2.5 分钟 / 台',
    skillLevel: '初级',
    purpose:
      '产线终点：对过程检合格品完成内衬防护、封箱贴唛与扫码入库，实现账实一致并交付仓储，闭合整条产线物流。',
    prerequisites: [
      '产品带过程检 PASS 绿标',
      '纸箱、泡棉规格与型号匹配，库位已分配',
      '封箱器、台秤、托盘可用',
    ],
    tools: ['封箱器', '台秤', '托盘', '扫码枪'],
    materials: ['纸箱', '泡棉内衬', '干燥剂', '箱唛标签'],
    safety: ['刀具收口朝内', '搬箱注意腰部发力姿势'],
    notes: [
      '无 PASS 标一律退回过程检，禁止包装',
      '一箱一台，禁止混型号；箱唛方向与托盘码放一致',
      '入库过账须在装箱后 30 分钟内完成，产线产出才算闭环',
    ],
    steps: [
      {
        id: 'pk-1',
        title: '确认过程检放行',
        detail:
          '核验 PASS 绿标与序列号，除尘后装入防静电袋。无绿标退回过程检，不进入内衬。',
        illustration: 'pack',
        callouts: ['核 PASS 标', '防静电袋'],
        annotations: [
          {
            id: 'pk-1-a1',
            kind: 'keypoint',
            x: 50,
            y: 58,
            text: '成品位',
          },
        ],
      },
      {
        id: 'pk-2',
        title: '内衬封箱',
        detail:
          '泡棉凹槽朝上，产品面板朝上落入；附件入侧槽，放干燥剂。工字型封箱，箱唛贴侧面指定区，称重复核偏差 ≤ 3%。',
        illustration: 'pack',
        callouts: ['凹槽定位', '工字封箱'],
      },
      {
        id: 'pk-3',
        title: '扫码入库结线',
        detail:
          '扫描箱唛与库位码入库，码放指定托盘。更新产线看板为「已入库」，本台产品完成 A 线全流程。',
        illustration: 'handoff',
        callouts: ['箱唛+库位', '产线闭环'],
      },
    ],
    qcPoints: [
      {
        id: 'pk-q1',
        label: '包装资格',
        standard: '仅过程检 PASS 产品可包装',
        method: '绿标目视',
      },
      {
        id: 'pk-q2',
        label: '防护完整',
        standard: '产品不晃动、无压迫变形',
        method: '轻摇检查',
      },
      {
        id: 'pk-q3',
        label: '账实一致',
        standard: '系统入库数 = 实物箱数',
        method: '扫码过账',
      },
    ],
    revision: 'Rev.A / 2025-08',
    owner: '仓储部 · 孙凯',
  },
  {
    id: 'polymer-label',
    code: 'SOP-A06',
    name: '聚合物标签',
    station: '包装 · 聚合物标签工位',
    line: SEED_LINE.name,
    sequence: 6,
    upstream: '包装入库（合格品）',
    downstream: '成品仓 / 发运',
    cycleTime: '按项目工单扫码核对',
    skillLevel: '初级',
    purpose:
      '在聚合物标签工位按当前项目核对扫码数据与工单 IMEI：对应则 OK 入账，不对应则 NG 并弹窗拦截。扫码记录只保存在所选项目下，同一数据多次扫码只保留最后一次。',
    prerequisites: [
      '已选择正确项目，工单 IMEI 已载入本项目',
      '扫码枪可正常输入，打印机可做打印测试',
      '作业前确认标签为聚合物标签（PAPER55 规格贴）',
    ],
    tools: ['扫码枪', '标签打印机', '工位电脑'],
    materials: ['聚合物标签（PAPER55 规格贴）', '本项目工单'],
    safety: ['打印测试时远离出纸口', '工位台面保持干燥'],
    notes: [
      '必须先选项目再扫码，禁止把扫码数据记到其他项目',
      '扫码 IMEI 与本项目工单对应才 OK；对不上为 NG，须看弹窗处理',
      '中途可能重复扫码：同一数据只保存一次，再次扫到保留最后一次，禁止留下多条相同记录',
      '开班或换纸后先做打印测试，确认版式与出纸正常再批量作业',
      '除「自定义」外的选项均适用上述规则，并提供「允许单个重」：默认关闭时禁止重复保存；开启后允许单个号码重复保存',
      '「自定义」只做自由排版与打印，不套用扫码校验、去重与允许单个重',
    ],
    steps: [
      {
        id: 'pl-1',
        title: '选择项目并核对工单',
        detail:
          '在聚合物标签界面选择当前项目，确认工单号与 IMEI 清单属于本项目。不同项目的工单与扫码记录互不串用。',
        illustration: 'polymer-label',
        callouts: ['先选项目', '工单属本项目'],
      },
      {
        id: 'pl-2',
        title: '打印测试',
        detail:
          '点击「打印测试」，核对本项目聚合物标签（PAPER55 规格贴）版式、边距与出纸。测试页标明非正式量产。',
        illustration: 'polymer-label',
        callouts: ['先测后打', '核对版式'],
      },
      {
        id: 'pl-3',
        title: '扫码与工单 IMEI 核对',
        detail:
          '扫描产品或标签上的 IMEI。与当前项目工单 IMEI 对应则弹窗 OK 并保存；对应不上则弹窗 NG。扫码数据写入当前项目。',
        illustration: 'polymer-label',
        callouts: ['对应才 OK', 'NG 弹窗'],
      },
      {
        id: 'pl-4',
        title: '重复扫码与允许单个重',
        detail:
          '中途可能对同一数据扫多次。默认禁止重复保存，每个数据只留最后一次。除自定义外的选项可勾选「允许单个重」，开启后同一号码再次扫入会再保存一条。自定义不套用本步规则。',
        illustration: 'handoff',
        callouts: ['默认去重', '允许单个重'],
      },
    ],
    qcPoints: [
      {
        id: 'pl-q1',
        label: '项目隔离',
        standard: '扫码记录只出现在当前所选项目',
        method: '切换项目核对列表',
      },
      {
        id: 'pl-q2',
        label: 'IMEI 对应',
        standard: '扫码数据与本项目工单 IMEI 对应为 OK，否则 NG 并弹窗',
        method: '逐只扫码判定',
      },
      {
        id: 'pl-q3',
        label: '禁止重复保存',
        standard: '同一数据仅一条记录，保留最后一次',
        method: '重复扫码后核对手表',
      },
      {
        id: 'pl-q4',
        label: '打印测试',
        standard: '受规则选项的测试页可打出对应版式；自定义除外',
        method: '打印测试页目视',
      },
      {
        id: 'pl-q5',
        label: '允许单个重',
        standard: '默认关闭时同一数据一条；开启后允许重复保存。自定义无此开关',
        method: '开关前后重复扫同一号码',
      },
    ],
    revision: 'Rev.A / 2026-12',
    owner: '包装 · 聚合物标签',
  },
]
