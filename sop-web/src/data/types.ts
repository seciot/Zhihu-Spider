export type QcPoint = {
  id: string
  label: string
  standard: string
  method: string
}

/** 附图注释类型：箭头、序号、文字框、关键点 */
export type AnnotationKind = 'arrow' | 'number' | 'text' | 'keypoint'

/**
 * 注释坐标基于附图 viewBox（480×280）的归一化百分比 0–100，
 * 便于随示意图缩放而不失真。
 */
export type Annotation = {
  id: string
  kind: AnnotationKind
  x: number
  y: number
  /** 箭头终点 */
  x2?: number
  y2?: number
  text?: string
  number?: number
}

export type ProcessStep = {
  id: string
  title: string
  detail: string
  durationHint?: string
  illustration: IllustrationKind
  callouts?: string[]
  annotations?: Annotation[]
}

export type IllustrationKind =
  | 'incoming-check'
  | 'line-load'
  | 'assemble'
  | 'machine'
  | 'process-qc'
  | 'pack'
  | 'polymer-label'
  | 'handoff'

export type Process = {
  id: string
  code: string
  name: string
  station: string
  line: string
  sequence: number
  upstream: string
  downstream: string
  cycleTime: string
  skillLevel: '初级' | '中级' | '高级'
  purpose: string
  prerequisites: string[]
  tools: string[]
  materials: string[]
  safety: string[]
  notes: string[]
  steps: ProcessStep[]
  qcPoints: QcPoint[]
  revision: string
  owner: string
}

export type LineMeta = {
  name: string
  overview: string
}

export const ILLUSTRATION_OPTIONS: { value: IllustrationKind; label: string }[] = [
  { value: 'incoming-check', label: '来料检示意' },
  { value: 'line-load', label: '上料示意' },
  { value: 'assemble', label: '装配示意' },
  { value: 'machine', label: '加工/紧固示意' },
  { value: 'process-qc', label: '过程检示意' },
  { value: 'pack', label: '包装示意' },
  { value: 'polymer-label', label: '聚合物标签示意' },
  { value: 'handoff', label: '过站移交示意' },
]

export const SKILL_LEVELS = ['初级', '中级', '高级'] as const

export const ANNOTATION_KIND_LABELS: Record<AnnotationKind, string> = {
  arrow: '箭头',
  number: '序号',
  text: '文字框',
  keypoint: '关键点',
}
