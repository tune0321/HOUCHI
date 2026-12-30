import { it, expect, vi } from 'vitest'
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
it('retains early defense and lets some damage through shields starting in chapter 3', () => {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.95)
  try {
    function damage(stage: number, shield: number) {
      const g = create('雪', 0)
      g.unlocked = 49
      visit(g, stage)
      g.attack = 12
      g.alloc.def = 800
      g.alloc.hp = 1000
      g.hp = 18325
      g.shield = shield
      g.wave.attack = 0.25
      simulate(g, 0.25)
      return 18325 - g.hp
    }
    expect(damage(9, 500)).toBe(0)
    for (let stage = 10; stage < 50; stage++) {
      const shielded = damage(stage, 500)
      expect(shielded).toBeGreaterThan(0)
      expect(shielded).toBeLessThan(damage(stage, 0))
    }
    expect(damage(30, 500)).toBeGreaterThan(damage(10, 500))
    expect(stages[9].hp).toBe(Math.round(54 * 1.142 ** 9 * 4))
    expect(stages[30].hp).toBeGreaterThan(Math.round(54 * 1.142 ** 30))
  } finally {
    random.mockRestore()
  }
})
