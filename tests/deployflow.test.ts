import { describe, expect, it } from 'vitest'
import { create, queueDepth, scale, submit, tick, validate } from '../src/pieces/logic/deployflow'

const ok = { project: 'shop-frontend', stages: ['build', 'test', 'deploy'], stageSeconds: 3, failAt: null }

describe('the validator rules of the DeployFlow contract', () => {
  it('accepts the demo request', () => {
    expect(validate(ok)).toEqual([])
  })
  it('rejects a project name that breaks the pattern', () => {
    expect(validate({ ...ok, project: 'Shop Frontend' })).toContain('project')
  })
  it('rejects stages out of order or unknown', () => {
    expect(validate({ ...ok, stages: ['test', 'build'] })).toContain('stages')
    expect(validate({ ...ok, stages: ['lint'] })).toContain('stages')
    expect(validate({ ...ok, stages: [] })).toContain('stages')
  })
  it('keeps stage_seconds between 1 and 30', () => {
    expect(validate({ ...ok, stageSeconds: 0 })).toContain('stage_seconds')
    expect(validate({ ...ok, stageSeconds: 31 })).toContain('stage_seconds')
  })
  it('only lets a pipeline fail at one of its own stages', () => {
    expect(validate({ ...ok, stages: ['build'], failAt: 'test' })).toContain('fail_at')
  })
})

describe('the simulated platform', () => {
  it('answers 202 and queues a valid request, 422 and queues nothing for an invalid one', () => {
    const a = submit(create(1), ok)
    expect(a.code).toBe(202)
    expect(queueDepth(a.flow)).toBe(1)
    const b = submit(a.flow, { ...ok, project: '!' })
    expect(b.code).toBe(422)
    expect(b.flow.jobs.length).toBe(1)
  })

  it('runs build, test and deploy in order and ends succeeded', () => {
    let { flow } = submit(create(1), { ...ok, stageSeconds: 1 })
    for (let i = 0; i < 4; i++) flow = tick(flow)
    expect(flow.jobs[0].status).toBe('succeeded')
    expect(flow.jobs[0].stages.map((s) => s.state)).toEqual(['succeeded', 'succeeded', 'succeeded'])
  })

  it('fails at the requested stage and leaves the rest pending', () => {
    let { flow } = submit(create(1), { ...ok, stageSeconds: 1, failAt: 'test' })
    for (let i = 0; i < 4; i++) flow = tick(flow)
    expect(flow.jobs[0].status).toBe('failed')
    expect(flow.jobs[0].stages.map((s) => s.state)).toEqual(['succeeded', 'failed', 'pending'])
  })

  it('serves the queue in order with one worker, three at a time with three', () => {
    let one = create(1)
    for (let i = 0; i < 3; i++) one = submit(one, ok).flow
    one = tick(one)
    expect(one.jobs.map((j) => j.status)).toEqual(['running', 'queued', 'queued'])
    expect(queueDepth(one)).toBe(2)

    let three = scale(create(1), 3)
    for (let i = 0; i < 3; i++) three = submit(three, ok).flow
    three = tick(three)
    expect(three.jobs.map((j) => j.status)).toEqual(['running', 'running', 'running'])
    expect(queueDepth(three)).toBe(0)
  })

  it('scales between one and three workers', () => {
    expect(scale(create(1), 9).workers).toBe(3)
    expect(scale(create(3), 0).workers).toBe(1)
  })
})
