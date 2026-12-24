import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  getPolymerOption,
  POLYMER_OPTIONS,
  SEED_CUSTOM_DRAFT,
  SEED_POLYMER_STATE,
} from '../data/polymerSeed'
import type {
  CustomLabelDraft,
  PolymerLabelState,
  PolymerOptionId,
  PolymerProject,
  PolymerScanRecord,
  PolymerWorkOrderItem,
  ScanApplyResult,
} from '../data/polymerTypes'
import { applyScan, collapseLastByKey, parseWorkOrderText, scansOf } from '../lib/polymerScan'

const STORAGE_KEY = 'sop-web:polymer-label:v2'

type PolymerContextValue = {
  selectedProjectId: string
  selectedOptionId: PolymerOptionId
  projects: PolymerProject[]
  selectedProject: PolymerProject | undefined
  custom: CustomLabelDraft
  optionScans: PolymerScanRecord[]
  allowSingleDup: boolean
  selectProject: (id: string) => void
  selectOption: (id: PolymerOptionId) => void
  setAllowSingleDup: (on: boolean) => void
  addProject: (name: string) => PolymerProject
  scan: (raw: string) => ScanApplyResult | { error: string }
  replaceWorkOrder: (text: string) => { ok: true; count: number } | { ok: false; error: string }
  updateCustom: (patch: Partial<CustomLabelDraft>) => void
  resetPolymerSeed: () => void
}

const PolymerContext = createContext<PolymerContextValue | null>(null)

function cloneSeed(): PolymerLabelState {
  return structuredClone(SEED_POLYMER_STATE)
}

function normalizeProject(p: PolymerProject & { scans?: PolymerScanRecord[] }): PolymerProject {
  const scansByOption: PolymerProject['scansByOption'] = {}
  const source = { ...(p.scansByOption ?? {}) }
  if (Array.isArray(p.scans) && !source['paper-tag']) {
    source['paper-tag'] = p.scans
  }
  for (const [key, rows] of Object.entries(source)) {
    scansByOption[key as keyof typeof source] = (rows ?? []).map((row, i) => ({
      ...row,
      id: row.id || `scan-${row.dataKey}-${i}`,
    }))
  }
  return {
    id: p.id,
    name: p.name,
    workOrderNo: p.workOrderNo,
    workOrder: Array.isArray(p.workOrder) ? p.workOrder : [],
    scansByOption,
  }
}

function isOptionId(id: string): id is PolymerOptionId {
  return POLYMER_OPTIONS.some((o) => o.id === id)
}

function loadState(): PolymerLabelState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return cloneSeed()
    const parsed = JSON.parse(raw) as PolymerLabelState
    if (!parsed?.selectedProjectId || !Array.isArray(parsed.projects) || parsed.projects.length === 0) {
      return cloneSeed()
    }
    const projects = parsed.projects.map(normalizeProject)
    const selected = projects.some((p) => p.id === parsed.selectedProjectId)
      ? parsed.selectedProjectId
      : projects[0].id
    const option = isOptionId(parsed.selectedOptionId) ? parsed.selectedOptionId : 'paper-tag'
    return {
      selectedProjectId: selected,
      selectedOptionId: option,
      projects,
      custom: { ...SEED_CUSTOM_DRAFT, ...parsed.custom },
      allowSingleDupByOption: parsed.allowSingleDupByOption ?? {},
    }
  } catch {
    return cloneSeed()
  }
}

function persist(state: PolymerLabelState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function PolymerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PolymerLabelState>(() => loadState())

  const commit = useCallback((next: PolymerLabelState) => {
    setState(next)
    persist(next)
  }, [])

  const selectedProject = useMemo(
    () => state.projects.find((p) => p.id === state.selectedProjectId),
    [state],
  )

  const optionScans = useMemo(() => {
    if (!selectedProject) return []
    return scansOf(selectedProject, state.selectedOptionId)
  }, [selectedProject, state.selectedOptionId])

  const allowSingleDup = Boolean(state.allowSingleDupByOption[state.selectedOptionId])

  const selectProject = useCallback(
    (id: string) => {
      if (!state.projects.some((p) => p.id === id)) return
      commit({ ...state, selectedProjectId: id })
    },
    [state, commit],
  )

  const selectOption = useCallback(
    (id: PolymerOptionId) => {
      if (!isOptionId(id)) return
      commit({ ...state, selectedOptionId: id })
    },
    [state, commit],
  )

  const addProject = useCallback(
    (name: string) => {
      const project: PolymerProject = {
        id: uid('proj'),
        name: name.trim() || '新项目',
        workOrderNo: `DEMO-WO-${Date.now().toString(36).toUpperCase()}`,
        workOrder: [],
        scansByOption: {},
      }
      commit({
        ...state,
        selectedProjectId: project.id,
        projects: [...state.projects, project],
      })
      return project
    },
    [state, commit],
  )

  const updateSelected = useCallback(
    (updater: (project: PolymerProject) => PolymerProject) => {
      const nextProjects = state.projects.map((p) =>
        p.id === state.selectedProjectId ? updater(p) : p,
      )
      commit({ ...state, projects: nextProjects })
    },
    [state, commit],
  )

  const setAllowSingleDup = useCallback(
    (on: boolean) => {
      const option = getPolymerOption(state.selectedOptionId)
      if (!option?.ruled) return
      const nextFlags = { ...state.allowSingleDupByOption, [option.id]: on }
      let nextProjects = state.projects
      if (!on) {
        nextProjects = state.projects.map((p) => ({
          ...p,
          scansByOption: {
            ...p.scansByOption,
            [option.id]: collapseLastByKey(scansOf(p, option.id)),
          },
        }))
      }
      commit({ ...state, allowSingleDupByOption: nextFlags, projects: nextProjects })
    },
    [state, commit],
  )

  const scan = useCallback(
    (raw: string): ScanApplyResult | { error: string } => {
      const option = getPolymerOption(state.selectedOptionId)
      if (!option?.ruled) {
        return { error: '自定义选项不套用扫码校验与保存规则' }
      }
      const current = state.projects.find((p) => p.id === state.selectedProjectId)
      if (!current) return { error: '请先选择项目' }
      const allow = Boolean(state.allowSingleDupByOption[option.id])
      const result = applyScan(current, option.id, raw, allow)
      const nextProjects = state.projects.map((p) =>
        p.id === current.id ? result.project : p,
      )
      commit({ ...state, projects: nextProjects })
      return result
    },
    [state, commit],
  )

  const replaceWorkOrder = useCallback(
    (text: string) => {
      const items: PolymerWorkOrderItem[] = parseWorkOrderText(text)
      if (items.length === 0) {
        return { ok: false as const, error: '未解析到有效 IMEI，请每行填写一个工单号码' }
      }
      updateSelected((p) => ({ ...p, workOrder: items }))
      return { ok: true as const, count: items.length }
    },
    [updateSelected],
  )

  const updateCustom = useCallback(
    (patch: Partial<CustomLabelDraft>) => {
      commit({ ...state, custom: { ...state.custom, ...patch } })
    },
    [state, commit],
  )

  const resetPolymerSeed = useCallback(() => {
    commit(cloneSeed())
  }, [commit])

  const value = useMemo<PolymerContextValue>(
    () => ({
      selectedProjectId: state.selectedProjectId,
      selectedOptionId: state.selectedOptionId,
      projects: state.projects,
      selectedProject,
      custom: state.custom,
      optionScans,
      allowSingleDup,
      selectProject,
      selectOption,
      setAllowSingleDup,
      addProject,
      scan,
      replaceWorkOrder,
      updateCustom,
      resetPolymerSeed,
    }),
    [
      state.selectedProjectId,
      state.selectedOptionId,
      state.projects,
      selectedProject,
      state.custom,
      optionScans,
      allowSingleDup,
      selectProject,
      selectOption,
      setAllowSingleDup,
      addProject,
      scan,
      replaceWorkOrder,
      updateCustom,
      resetPolymerSeed,
    ],
  )

  return <PolymerContext.Provider value={value}>{children}</PolymerContext.Provider>
}

export function usePolymer() {
  const ctx = useContext(PolymerContext)
  if (!ctx) throw new Error('usePolymer 必须在 PolymerProvider 内使用')
  return ctx
}
