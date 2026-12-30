import { it, expect } from 'vitest'
import { create } from '../src/engine/state'
import { simulate } from '../src/engine/combat'
import { stats } from '../src/engine/stats'
import { stages } from '../src/data/world'
import { makeGear, storeGear, best, upgrade, dispose } from '../src/engine/equipment'
it('guarantees a first-minute drop, compares, equips and upgrades to +20', () => {
  const g = create('星', 0)
  simulate(g, 55)
  expect(g.items.length).toBeGreaterThan(0)
  const x = makeGear(g, stages[42], 6, 0)
  storeGear(g, x)
  expect(x.options).toHaveLength(6)
  const power = stats(g).power
  best(g)
  expect(stats(g).power).toBeGreaterThan(power)
  g.gold = 1e9
  g.dust = 999
  for (let i = 0; i < 25; i++) upgrade(g, x)
  expect(x.plus).toBe(20)
  dispose(g, x, true)
  expect(g.items).toContain(x)
})
it('respects locks and salvage thresholds', () => {
  const g = create('星', 0),
    x = makeGear(g, stages[1], 1)
  x.locked = true
  storeGear(g, x)
  dispose(g, x, false)
  dispose(g, x, true)
  expect(g.items).toHaveLength(1)
  g.salvage = 2
  storeGear(g, makeGear(g, stages[1], 2))
  expect(g.dust).toBe(5)
  x.locked = false
  dispose(g, x, true)
  expect(g.gold).toBeGreaterThan(0)
})
it('keeps a bounded record for acquired, automatically dismantled and overflow gear', () => {
  const g = create('夜', 0)
  const gear = makeGear(g, stages[0], 4, 3)
  storeGear(g, gear)
  expect(g.drops[0]).toMatchObject({ id: gear.id, status: '獲得', slot: 3, rank: 4, dust: 0 })
  g.salvage = 1
  storeGear(g, makeGear(g, stages[0], 0))
  expect(g.drops[0]).toMatchObject({ status: '自動分解', dust: 1 })
  for (let n = 0; n < 245; n++) storeGear(g, makeGear(g, stages[0], 2))
  expect(g.drops[0]).toMatchObject({ status: '満杯・分解', dust: 5 })
  expect(g.drops).toHaveLength(60)
})
