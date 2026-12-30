import { recipes, mutationChance } from '../data/recipes'
import { weighted } from '../data/gear'
import { names } from '../data/world'
import { log, type Game, type Pet } from './state'
import { grantPet } from './pets'

export function eligible(g: Game, p: Pet) {
  return g.pets.includes(p) && !p.locked && !g.party.includes(p.id)
}
export function preview(a: Pet, b: Pet) {
  const special = recipes.find(
    ([x, y]) => (x === a.species && y === b.species) || (y === a.species && x === b.species),
  )?.[2]
  const normal = 100 - mutationChance
  const pool = special
    ? [[special, normal]]
    : [
        [a.species, normal * 0.3],
        [b.species, normal * 0.3],
        [(a.species + b.species + 1) % 30, normal * 0.4],
      ]
  const odds = new Map<number, number>()
  for (const [id, chance] of [...pool, [35, mutationChance]]) odds.set(id, (odds.get(id) || 0) + chance)
  return { special, candidates: Array.from(odds, ([id, rate]) => ({ id, rate })) }
}
export function fuse(g: Game, a: Pet, b: Pet, roll = Math.random()) {
  if (a === b || !eligible(g, a) || !eligible(g, b)) return
  const { special, candidates } = preview(a, b)
  const species =
    candidates[
      weighted(
        candidates.map((c) => c.rate),
        roll,
      )
    ].id
  const rank = Math.min(
    6,
    Math.max(a.rank, b.rank) + (special || species === 35 || Math.random() < 0.15 ? 1 : 0),
  )
  g.pets = g.pets.filter((p) => p !== a && p !== b)
  const result = grantPet(g, species, rank),
    p = result.pet
  p.iv = Math.min(100, Math.round((a.iv + b.iv) * 0.43 + Math.random() * 20))
  p.lv = Math.min(20, 1 + Math.floor((a.lv + b.lv) / 4))
  p.inherited = (Math.random() < 0.5 ? a : b).species
  if (special === species && !g.recipes.includes(species)) g.recipes.push(species)
  log(g, '配合で ' + names[species] + ' が誕生', rank)
  return result
}
