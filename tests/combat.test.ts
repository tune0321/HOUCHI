import { it, expect } from 'vitest'
import { create, visit } from '../src/engine/state'
import { simulate } from '../src/engine/combat'
import { stages } from '../src/data/world'
import { skills } from '../src/data/skills'
it.each([0, 1, 2])('job %s progresses and levels', (job) => {
  const g = create('ミア', job)
  expect(skills[job].length).toBeGreaterThanOrEqual(5)
  simulate(g, 60)
  expect(g.kills).toBeGreaterThanOrEqual(10)
  expect(g.lv).toBeGreaterThan(1)
  expect(g.unlocked).toBe(1)
  expect(g.stage).toBe(0)
  g.auto = true
  simulate(g, 10)
  expect(g.stage).toBe(1)
})
it('gates stages, including the 10 bosses', () => {
  const g = create('アスカ', 2)
  expect(stages.filter((s) => s.boss)).toHaveLength(10)
  visit(g, 49)
  expect(g.stage).toBe(0)
  g.unlocked = 4
  visit(g, 4)
  g.lv = 100
  simulate(g, 5)
  expect(g.unlocked).toBe(5)
})
it('defeat resets the encounter, with no free rewards', () => {
  const g = create('ユウ', 1)
  g.unlocked = 49
  visit(g, 49)
  simulate(g, 80)
  expect(g.kills).toBe(0)
  expect(g.gold).toBe(0)
  expect(g.log.length).toBeGreaterThan(1)
})
