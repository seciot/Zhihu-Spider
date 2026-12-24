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
    return {
      line: parsed.line,
      processes: ensureSeedStations(parsed.processes.map(normalizeProcess)),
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

/** 本机已有工序时补入新增样例工位（如聚合物标签），避免旧缓存缺站 */
function ensureSeedStations(processes: Process[]): Process[] {
  const ids = new Set(processes.map((p) => p.id))
  const missing = SEED_PROCESSES.filter((p) => !ids.has(p.id)).map((p) =>
    structuredClone(normalizeProcess(p)),
  )
  if (missing.length === 0) return processes
  return [...processes, ...missing].sort((a, b) => a.sequence - b.sequence)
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
        commit(parsed.line, parsed.processes.map(normalizeProcess))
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
