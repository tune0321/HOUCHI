import { expect, it } from 'vitest'
import { stages, names } from '../src/data/world'
import { speciesPool, eggWeights } from '../src/data/monsters'
import { create } from '../src/engine/state'
import { simulate } from '../src/engine/combat'
import { grantPet, toggleParty } from '../src/engine/pets'
it('50 distinct stages can yield all 30 non-exclusive species', () => {
  expect(new Set(stages.map((x) => x.title)).size).toBe(50)
  expect(new Set(stages.flatMap((s) => speciesPool(s.i).map((m) => m.id))).size).toBe(names.length - 10)
  for (const s of stages) {
    expect(speciesPool(s.i).reduce((a, x) => a + x.rate, 0)).toBe(100)
    expect(eggWeights(s.i).reduce((a, b) => a + b, 0)).toBeCloseTo(100)
  }
})
it('all stages are reachable, including the final boss', () => {
  const g = create('光', 1)
  g.auto = true
  g.lv = 8000
  toggleParty(g, grantPet(g, 34, 6).pet)
  simulate(g, 3600)
  expect(g.stage).toBe(49)
  expect(g.clears.every((n, i) => n >= stages[i].need)).toBe(true)
})
