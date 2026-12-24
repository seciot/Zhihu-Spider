import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { SEED_LINE, SEED_PROCESSES } from '../data/seed'
import type { Annotation, LineMeta, Process, ProcessStep } from '../data/types'

const STORAGE_KEY = 'sop-web:v1'

type Persisted = {
  line: LineMeta
  processes: Process[]
}

type SopContextValue = {
  line: LineMeta
  processes: Process[]
  dirty: boolean
  getProcess: (id: string) => Process | undefined
  getProcessIndex: (id: string) => number
  updateLine: (patch: Partial<LineMeta>) => void
  upsertProcess: (process: Process) => void
  deleteProcess: (id: string) => void
  createProcess: () => Process
  updateStepAnnotations: (processId: string, stepId: string, annotations: Annotation[]) => void
  updateStep: (processId: string, step: ProcessStep) => void
  resetToSeed: () => void
  exportJson: () => string
  importJson: (raw: string) => { ok: true } | { ok: false; error: string }
}

const SopContext = createContext<SopContextValue | null>(null)

function loadPersisted(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { line: SEED_LINE, processes: structuredClone(SEED_PROCESSES) }
    const parsed = JSON.parse(raw) as Persisted
    if (!parsed?.line?.name || !Array.isArray(parsed.processes)) {
      return { line: SEED_LINE, processes: structuredClone(SEED_PROCESSES) }
    }
    const line =
      parsed.line.overview === OLD_POLYMER_OVERVIEW
        ? { ...parsed.line, overview: SEED_LINE.overview }
        : parsed.line
    return {
      line,
      processes: dropRemovedStations(ensureSeedStations(parsed.processes.map(normalizeProcess))),
    }
  } catch {
    return { line: SEED_LINE, processes: structuredClone(SEED_PROCESSES) }
  }
}

function normalizeProcess(p: Process): Process {
  return {
    ...p,
    prerequisites: p.prerequisites ?? [],
    tools: p.tools ?? [],
    materials: p.materials ?? [],
    safety: p.safety ?? [],
    notes: p.notes ?? [],
    steps: (p.steps ?? []).map((s) => ({
      ...s,
      callouts: s.callouts ?? [],
      annotations: s.annotations ?? [],
    })),
    qcPoints: p.qcPoints ?? [],
  }
}

function persist(data: Persisted) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

const OLD_POLYMER_OVERVIEW =
  '本样例按整条产线物料流向编排，非离散单机台演示。各工位首尾衔接：合格物料放行后上线，装配加工完成后过程检拦截不良，合格品再进入包装入库与聚合物标签扫码核对。可编辑工序文案、附图注释，并打印工艺卡。'

/** 本机已有工序时补入新增样例工位，避免旧缓存缺站 */
function ensureSeedStations(processes: Process[]): Process[] {
  const ids = new Set(processes.map((p) => p.id))
  const missing = SEED_PROCESSES.filter((p) => !ids.has(p.id)).map((p) =>
    structuredClone(normalizeProcess(p)),
  )
  if (missing.length === 0) return processes
  return [...processes, ...missing].sort((a, b) => a.sequence - b.sequence)
}

/** 去掉已下线的聚合物标签工位，并恢复包装站的下游去向 */
function dropRemovedStations(processes: Process[]): Process[] {
  return processes
    .filter((p) => p.id !== 'polymer-label')
    .map((p) =>
      p.id === 'pack' && p.downstream.includes('聚合物')
        ? { ...p, downstream: '成品仓 / 发运' }
        : p,
    )
}

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function SopProvider({ children }: { children: ReactNode }) {
  const [line, setLine] = useState<LineMeta>(() => loadPersisted().line)
  const [processes, setProcesses] = useState<Process[]>(() => loadPersisted().processes)
  const [dirty, setDirty] = useState(false)

  const commit = useCallback((nextLine: LineMeta, nextProcesses: Process[]) => {
    setLine(nextLine)
    setProcesses(nextProcesses)
    persist({ line: nextLine, processes: nextProcesses })
    setDirty(true)
  }, [])

  const getProcess = useCallback(
    (id: string) => processes.find((p) => p.id === id),
    [processes],
  )

  const getProcessIndex = useCallback(
    (id: string) => processes.findIndex((p) => p.id === id),
    [processes],
  )

  const updateLine = useCallback(
    (patch: Partial<LineMeta>) => {
      const next = { ...line, ...patch }
      const synced = processes.map((p) => ({ ...p, line: next.name }))
      commit(next, synced)
    },
    [line, processes, commit],
  )

  const upsertProcess = useCallback(
    (process: Process) => {
      const normalized = normalizeProcess({ ...process, line: line.name })
      const idx = processes.findIndex((p) => p.id === normalized.id)
      let next: Process[]
      if (idx >= 0) {
        next = processes.map((p, i) => (i === idx ? normalized : p))
      } else {
        next = [...processes, normalized]
      }
      next = [...next].sort((a, b) => a.sequence - b.sequence)
      commit(line, next)
    },
    [line, processes, commit],
  )

  const deleteProcess = useCallback(
    (id: string) => {
      const next = processes
        .filter((p) => p.id !== id)
        .map((p, i) => ({ ...p, sequence: i + 1 }))
      commit(line, next)
    },
    [line, processes, commit],
  )

  const createProcess = useCallback(() => {
    const seq = processes.length + 1
    const blank: Process = {
      id: uid('proc'),
      code: `SOP-A${String(seq).padStart(2, '0')}`,
      name: '新工序',
      station: `工位 ${seq}`,
      line: line.name,
      sequence: seq,
      upstream: seq > 1 ? processes[seq - 2]?.name ?? '' : '',
      downstream: '',
      cycleTime: '—',
      skillLevel: '初级',
      purpose: '',
      prerequisites: [],
      tools: [],
      materials: [],
      safety: [],
      notes: [],
      steps: [
        {
          id: uid('step'),
          title: '步骤 1',
          detail: '',
          illustration: 'handoff',
          callouts: [],
          annotations: [],
        },
      ],
      qcPoints: [],
      revision: 'Rev.A / 草稿',
      owner: '',
    }
    commit(line, [...processes, blank])
    return blank
  }, [line, processes, commit])

  const updateStepAnnotations = useCallback(
    (processId: string, stepId: string, annotations: Annotation[]) => {
      const next = processes.map((p) => {
        if (p.id !== processId) return p
        return {
          ...p,
          steps: p.steps.map((s) => (s.id === stepId ? { ...s, annotations } : s)),
        }
      })
      commit(line, next)
    },
    [line, processes, commit],
  )

  const updateStep = useCallback(
    (processId: string, step: ProcessStep) => {
      const next = processes.map((p) => {
        if (p.id !== processId) return p
        return {
          ...p,
          steps: p.steps.map((s) => (s.id === step.id ? { ...step } : s)),
        }
      })
      commit(line, next)
    },
    [line, processes, commit],
  )

  const resetToSeed = useCallback(() => {
    const nextLine = structuredClone(SEED_LINE)
    const nextProcesses = structuredClone(SEED_PROCESSES)
    commit(nextLine, nextProcesses)
    setDirty(false)
  }, [commit])

  const exportJson = useCallback(() => {
    return JSON.stringify({ line, processes }, null, 2)
  }, [line, processes])

  const importJson = useCallback(
    (raw: string) => {
      try {
        const parsed = JSON.parse(raw) as Persisted
        if (!parsed?.line?.name || !Array.isArray(parsed.processes)) {
          return { ok: false as const, error: 'JSON 格式无效：需要 line 与 processes' }
        }
        commit(parsed.line, dropRemovedStations(parsed.processes.map(normalizeProcess)))
        return { ok: true as const }
      } catch {
        return { ok: false as const, error: '无法解析 JSON' }
      }
    },
    [commit],
  )

  const value = useMemo<SopContextValue>(
    () => ({
      line,
      processes,
      dirty,
      getProcess,
      getProcessIndex,
      updateLine,
      upsertProcess,
      deleteProcess,
      createProcess,
      updateStepAnnotations,
      updateStep,
      resetToSeed,
      exportJson,
      importJson,
    }),
    [
      line,
      processes,
      dirty,
      getProcess,
      getProcessIndex,
      updateLine,
      upsertProcess,
      deleteProcess,
      createProcess,
      updateStepAnnotations,
      updateStep,
      resetToSeed,
      exportJson,
      importJson,
    ],
  )

  return <SopContext.Provider value={value}>{children}</SopContext.Provider>
}

export function useSop() {
  const ctx = useContext(SopContext)
  if (!ctx) throw new Error('useSop 必须在 SopProvider 内使用')
  return ctx
}
