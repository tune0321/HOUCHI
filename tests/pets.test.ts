import { it, expect } from 'vitest'
import { create } from '../src/engine/state'
import { stats } from '../src/engine/stats'
import { simulate } from '../src/engine/combat'
import { grantEgg, grantPet, hatch, toggleParty, train, release } from '../src/engine/pets'
import { speciesPool, hatchRates, traits } from '../src/data/monsters'
it('eggs arrive early, hatch in batches, and consume once', () => {
  const g = create('月', 1)
  simulate(g, 60)
  expect(Object.values(g.eggs).reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(3)
  grantEgg(g, 46, 4, 10)
  const pets = hatch(g, '46-4', 10)
  expect(pets).toHaveLength(10)
  expect(pets.every((x) => speciesPool(46).some((m) => m.id === x.pet.species) && x.pet.rank >= 4)).toBe(
    true,
  )
  expect(hatch(g, '46-4', 1)).toHaveLength(0)
  expect(traits).toHaveLength(36)
  for (const row of hatchRates) expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(100)
})
it('party is capped and actually benefits player', () => {
  const g = create('風', 0)
  for (const s of [0, 2, 11, 4]) toggleParty(g, grantPet(g, s, 2).pet)
  expect(g.party).toHaveLength(3)
  expect(stats(g).speed).toBeGreaterThan(0.87)
  expect(stats(g).b.gold).toBe(10)
  expect(stats(g).allies[2].blast).toBeGreaterThan(0)
  const p = g.pets[0],
    before = stats(g).power
  g.gold = 1e6
  g.dust = 300
  for (let i = 0; i < 4; i++) train(g, p, i)
  expect(stats(g).power).toBeGreaterThan(before)
  release(g, p)
  expect(g.pets).toContain(p)
  simulate(g, 1)
  expect(g.events.some((e) => e.type === 'ally')).toBe(true)
})
