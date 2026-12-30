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
  expect(preview(b, a).candidates[0]).toEqual({ id: z, rate: 98 })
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
