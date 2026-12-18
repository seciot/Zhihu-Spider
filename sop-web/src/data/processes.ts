/**
 * 兼容入口：种子数据与类型从 seed / types 导出。
 * 运行时读写请使用 SopStore（localStorage 持久化）。
 */
export type {
  Annotation,
  AnnotationKind,
  IllustrationKind,
  LineMeta,
  Process,
  ProcessStep,
  QcPoint,
} from './types'
export { ANNOTATION_KIND_LABELS, ILLUSTRATION_OPTIONS, SKILL_LEVELS } from './types'
export { SEED_LINE, SEED_PROCESSES } from './seed'

import { SEED_LINE, SEED_PROCESSES } from './seed'

/** @deprecated 请用 useSop().processes；保留给静态导入兼容 */
export const LINE_NAME = SEED_LINE.name
/** @deprecated 请用 useSop().line.overview */
export const LINE_OVERVIEW = SEED_LINE.overview
/** @deprecated 请用 useSop().processes */
export const processes = SEED_PROCESSES

export function getProcess(id: string) {
  return SEED_PROCESSES.find((p) => p.id === id)
}

export function getProcessIndex(id: string) {
  return SEED_PROCESSES.findIndex((p) => p.id === id)
}
