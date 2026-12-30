import { it, expect } from 'vitest'
import { dropEgg, rows } from '../src/engine/board'
import { hatchAll, grantEgg, grantPet } from '../src/engine/pets'
import { config } from '../src/data/world'
import { create } from '../src/engine/state'
it('maps all 64 paths to their visual pockets and honors the rank ceiling', () => {
  const counts = [0, 0, 0]
  for (let path = 0; path < 2 ** rows; path++) {
    let i = 0
    const result = dropEgg(1, () => ((path >> i++) & 1 ? 0.8 : 0.2))
    expect(result.path.filter((n) => n === 1)).toHaveLength(result.slot)
    expect(result.rank).toBe(1 + result.bonus)
    counts[result.bonus]++
  }
  expect(counts).toEqual([50, 12, 2])
  expect(dropEgg(5, () => 0).bonus).toBe(1)
  expect(dropEgg(6, () => 0.99).bonus).toBe(0)
})
it('hatches all regions once, including skipped playback, with individual rolls', () => {
  const g = create('茜', 0)
  g.skip = true
  grantEgg(g, 0, 0, 2)
  grantEgg(g, 30, 4, 3)
  const result = hatchAll(g)
  expect(result).toHaveLength(5)
  expect(result.every((r) => r.pet.rank === r.board.rank)).toBe(true)
  expect(g.eggs).toEqual({})
  expect(hatchAll(g)).toHaveLength(0)
})
it('keeps excess eggs when the stable fills and prioritizes high grades', () => {
  const g = create('葵', 2)
  while (g.pets.length < config.stable - 1) grantPet(g, 0, 0)
  grantEgg(g, 1, 0, 3)
  grantEgg(g, 33, 4, 2)
  const result = hatchAll(g)
  expect(result).toHaveLength(1)
  expect(result[0].board.baseRank).toBeGreaterThanOrEqual(4)
  expect(hatchAll(g)).toHaveLength(0)
  expect(g.eggs).toEqual({ '1-0': 3, '33-4': 1 })
})
