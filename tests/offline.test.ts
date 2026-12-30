import { it, expect } from 'vitest'
import { create, visit } from '../src/engine/state'
import { resume } from '../src/engine/offline'
import { save, load } from '../src/engine/save'
it('caps a long absence, holds stage, commits cursor and rejects duplicate time', () => {
  const g = create('海', 2)
  g.auto = true
  const now = g.last + 86400000
  const r = resume(g, now)!
  expect(g.time).toBe(43200)
  expect(g.stage).toBe(0)
  expect(g.unlocked).toBe(1)
  expect(r.xp).toBeGreaterThan(0)
  expect(r.gold).toBe(g.gold)
  expect(r.dust).toBeGreaterThan(0)
  expect(r.items.length).toBeGreaterThan(0)
  expect(r.eggs.length).toBeGreaterThan(0)
  const mem = new Map<string, string>()
  Object.assign(globalThis, {
    localStorage: {
      getItem: (s: string) => mem.get(s),
      setItem: (s: string, v: string) => mem.set(s, v),
    },
  })
  save(g)
  const copy = load()!
  expect(resume(copy, now)).toBeUndefined()
  expect(resume(copy, now - 5000)).toBeUndefined()
  expect(copy.gold).toBe(r.gold)
})
it('no offline rewards for enemies which cannot be killed', () => {
  const g = create('海', 0)
  g.unlocked = 49
  visit(g, 49)
  const r = resume(g, g.last + 3600000)!
  expect([r.gold, r.xp, r.kills, r.items.length, r.eggs.length]).toEqual([0, 0, 0, 0, 0])
})
it('accelerates credited time only, retaining a real cursor and 12-hour ceiling', () => {
  const g = create('梓', 0)
  const now = g.last + 60000
  const report = resume(g, now, 10)!
  expect([report.elapsed, report.seconds, g.time, g.last]).toEqual([60, 600, 600, now])
  expect(resume(g, now, 10)).toBeUndefined()
  expect(resume(g, now + 5000)?.seconds).toBe(5)
  expect(resume(g, now + 8640000, 10)?.seconds).toBe(43200)
})
