import { it, expect } from 'vitest'
import { create } from '../src/engine/state'
import { simulate } from '../src/engine/combat'
import { best } from '../src/engine/equipment'
import { stats } from '../src/engine/stats'
it.each([0, 1, 2])('samples early growth at job %s', (j) => {
  const g = create('緑', j)
  g.auto = true
  for (let t = 0; t < 30; t++) {
    simulate(g, 60)
    if (t === 0) {
      expect(g.items.length).toBeGreaterThan(0)
      expect(Object.values(g.eggs).reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(2)
    }
    best(g)
    if ([0, 4, 9, 19, 29].includes(t))
      console.log(j, t + 1, g.kills, g.lv, g.stage + 1, g.hp, stats(g).power)
  }
})
