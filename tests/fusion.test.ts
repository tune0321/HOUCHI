import { it, expect } from 'vitest'
import { create } from '../src/engine/state'
import { grantPet } from '../src/engine/pets'
import { fuse, preview } from '../src/engine/fusion'
import { recipes } from '../src/data/recipes'
it.each([...recipes])('discovers special %s × %s', (x, y, z) => {
  const g = create('風', 0),
    a = grantPet(g, x, 1).pet,
    b = grantPet(g, y, 2).pet
  a.iv = b.iv = 100
  a.lv = b.lv = 10
  expect(preview(b, a).candidates[0]).toEqual({ id: z, rate: 20 })
  const result = fuse(g, a, b, 0)!.pet
  expect(g.pets).toEqual([result])
  expect(result.species).toBe(z)
  expect(g.recipes).toContain(z)
  expect([x, y]).toContain(result.inherited)
  expect(result.lv).toBe(6)
  expect(result.iv).toBeGreaterThanOrEqual(86)
  expect(fuse(g, a, b)).toBeUndefined()
})
it('rejects locked, deployed or duplicate parents, allows mutation', () => {
  const g = create('風', 0),
    a = grantPet(g, 0, 1).pet,
    b = grantPet(g, 0, 1).pet
  expect(fuse(g, a, a)).toBeUndefined()
  a.locked = true
  expect(fuse(g, a, b)).toBeUndefined()
  a.locked = false
  g.party.push(b.id)
  expect(fuse(g, a, b)).toBeUndefined()
  g.party = []
  expect(fuse(g, a, b, 0.995)?.pet.species).toBe(35)
})
it('limits special offspring to their recipe and the displayed window', () => {
  const g = create('風', 0)
  const a = grantPet(g, 4, 2).pet,
    b = grantPet(g, 0, 1).pet
  expect(preview(a, b).candidates.reduce((sum, c) => sum + c.rate, 0)).toBeCloseTo(100)
  expect(fuse(g, a, b, 0.21)?.pet.species).not.toBe(36)
  expect(g.recipes).toHaveLength(0)
  const parents = [grantPet(g, 36, 2).pet, grantPet(g, 35, 2).pet]
  const pool = preview(parents[0], parents[1]).candidates
  expect(pool.filter((x) => x.id >= 30)).toEqual([{ id: 35, rate: 2 }])
})
