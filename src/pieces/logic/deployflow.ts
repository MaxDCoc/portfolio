/**
 * The rules the DeployFlow piece plays out, taken from the lab 2 contract: the validator's checks,
 * a FIFO queue that the API answers with 202 before any work starts, and workers that run each
 * stage for its seconds. A business failure (fail_at) ends the job and leaves later stages pending.
 * One tick is one simulated second.
 */
export const STAGES = ['build', 'test', 'deploy'] as const
export type Stage = (typeof STAGES)[number]
export type StageState = 'pending' | 'running' | 'succeeded' | 'failed'
export type JobStatus = 'queued' | 'running' | 'succeeded' | 'failed'
export type Field = 'project' | 'stages' | 'stage_seconds' | 'fail_at'

export interface Request {
  project: string
  stages: string[]
  stageSeconds: number
  failAt: string | null
}

export interface Job {
  id: number
  project: string
  status: JobStatus
  stages: { name: Stage; state: StageState }[]
  stageSeconds: number
  failAt: Stage | null
  /** Seconds left in the running stage. */
  left: number
  worker: number | null
}

export interface Flow {
  jobs: Job[]
  workers: number
  nextId: number
}

const PROJECT = /^[a-z0-9][a-z0-9-]{1,40}$/
const MAX_WORKERS = 3

export function validate(r: Request): Field[] {
  const errors: Field[] = []
  if (!PROJECT.test(r.project)) errors.push('project')
  const order = r.stages.map((s) => (STAGES as readonly string[]).indexOf(s))
  const inOrder = order.every((i, k) => i >= 0 && (k === 0 || i > order[k - 1]))
  if (r.stages.length === 0 || !inOrder) errors.push('stages')
  if (!Number.isInteger(r.stageSeconds) || r.stageSeconds < 1 || r.stageSeconds > 30) errors.push('stage_seconds')
  if (r.failAt !== null && !r.stages.includes(r.failAt)) errors.push('fail_at')
  return errors
}

const clampWorkers = (n: number) => Math.min(MAX_WORKERS, Math.max(1, Math.round(n)))

export const create = (workers: number): Flow => ({ jobs: [], workers: clampWorkers(workers), nextId: 1 })

export const scale = (f: Flow, workers: number): Flow => ({ ...f, workers: clampWorkers(workers) })

export const queueDepth = (f: Flow) => f.jobs.filter((j) => j.status === 'queued').length

export function submit(f: Flow, r: Request): { flow: Flow; code: 202 | 422; errors: Field[]; id: number | null } {
  const errors = validate(r)
  if (errors.length > 0) return { flow: f, code: 422, errors, id: null }
  const job: Job = {
    id: f.nextId,
    project: r.project,
    status: 'queued',
    stages: (r.stages as Stage[]).map((name) => ({ name, state: 'pending' })),
    stageSeconds: r.stageSeconds,
    failAt: r.failAt as Stage | null,
    left: 0,
    worker: null,
  }
  return { flow: { ...f, jobs: [...f.jobs, job], nextId: f.nextId + 1 }, code: 202, errors: [], id: job.id }
}

/** Starts the next pending stage of a job, or finishes it when none is left. */
function advance(j: Job): Job {
  const next = j.stages.findIndex((s) => s.state === 'pending')
  if (next < 0) return { ...j, status: 'succeeded', worker: null }
  const stages = j.stages.map((s, i) => (i === next ? { ...s, state: 'running' as const } : s))
  return { ...j, status: 'running', stages, left: j.stageSeconds }
}

export function tick(f: Flow): Flow {
  // Work one second on every running job.
  let jobs = f.jobs.map((j) => {
    if (j.status !== 'running') return j
    const left = j.left - 1
    if (left > 0) return { ...j, left }
    const current = j.stages.findIndex((s) => s.state === 'running')
    const failed = j.stages[current].name === j.failAt
    const stages = j.stages.map((s, i) =>
      i === current ? { ...s, state: failed ? ('failed' as const) : ('succeeded' as const) } : s,
    )
    if (failed) return { ...j, stages, left: 0, status: 'failed' as const, worker: null }
    return advance({ ...j, stages, left: 0 })
  })

  // Free workers take the oldest queued jobs, in order.
  const busy = new Set(jobs.filter((j) => j.status === 'running').map((j) => j.worker))
  const free = Array.from({ length: f.workers }, (_, i) => i + 1).filter((w) => !busy.has(w))
  jobs = jobs.map((j) => {
    if (j.status !== 'queued' || free.length === 0) return j
    return advance({ ...j, worker: free.shift() ?? null })
  })
  return { ...f, jobs }
}
