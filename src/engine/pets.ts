import { dropEgg } from './board'
import { weighted } from '../data/gear'
import { traits, eggWeights, hatchRates, speciesPool, type Effect } from '../data/monsters'
import { config, eggRanks, names, ranks } from '../data/world'
import { event, log, type Pet, type Game } from './state'

export function grantEgg(g: Game, stage: number, grade = weighted(eggWeights(stage)), count = 1) {
  const key = stage + '-' + grade
  g.eggs[key] = (g.eggs[key] || 0) + count
  const r = eggRanks[grade],
    text = ranks[r] + 'の卵'
  log(g, text, r)
  event(g, 'drop', '✦ ' + text)
  if (r >= 3) event(g, 'rare', text, r)
}
export function grantPet(g: Game, species: number, rank: number) {
  const pet: Pet = {
    id: ++g.uid,
    species,
    rank,
    lv: 1,
    skill: 1,
    evo: 0,
    limit: 0,
    iv: Math.floor(Math.random() * 101),
    locked: false,
    fav: false,
    inherited: -1,
  }
  const fresh = !g.seen.includes(species)
  if (fresh) g.seen.push(species)
  g.pets.push(pet)
  return { pet, fresh }
}
export function born(g: Game, species: number, baseRank: number) {
  const board = dropEgg(baseRank)
  return { ...grantPet(g, species, board.rank), board }
}
export type Birth = ReturnType<typeof born> & { parents?: number[] }

export function hatchAll(g: Game) {
  const results: Birth[] = []
  // When space is tight, use the highest grade first and preserve the rest.
  const keys = Object.keys(g.eggs).sort((a, b) => +b.split('-')[1] - +a.split('-')[1])
  for (const key of keys) {
    if (g.pets.length >= config.stable) break
    results.push(...hatch(g, key, g.eggs[key]))
  }
  return results
}
export function hatch(g: Game, key: string, count: number) {
  const [stage, grade] = key.split('-').map(Number)
  const results: Birth[] = []
  if (!g.eggs[key]) return results
  const pool = speciesPool(stage)
  while (g.eggs[key] && results.length < count && g.pets.length < config.stable) {
    const id = pool[weighted(pool.map((m) => m.rate))].id
    results.push(born(g, id, weighted(hatchRates[grade])))
    g.eggs[key]--
  }
  if (!g.eggs[key]) delete g.eggs[key]
  return results
}
export function toggleParty(g: Game, p: Pet) {
  if (!g.pets.includes(p)) return
  if (g.party.includes(p.id)) g.party = g.party.filter((id) => id !== p.id)
  else if (g.party.length < 3) g.party.push(p.id)
}
export function release(g: Game, p: Pet) {
  if (p.fav || p.locked || g.party.includes(p.id) || !g.pets.includes(p)) return
  g.pets.splice(g.pets.indexOf(p), 1)
  g.dust += p.rank + 1
}
export function powerOf(p: Pet) {
  return Math.round(
    (5 + p.lv * 2.8) * (1 + p.rank * 0.31 + p.evo * 0.52 + p.limit * 0.2) * (1 + p.iv / 180),
  )
}
export function bonusOf(p: Pet, inherited = false) {
  const [title, , key, n] = traits[inherited ? p.inherited : p.species]
  const value = +(n * (1 + (p.skill - 1) * 0.12 + p.evo * 0.15) * (inherited ? 0.5 : 1)).toFixed(1)
  return { title, key, value }
}
export function support(g: Game) {
  const b: Partial<Record<Effect, number>> = {}
  const allies = g.party
    .map((id) => g.pets.find((p) => p.id === id)!)
    .filter(Boolean)
    .map((p) => {
      let blast = 0
      for (const inherited of p.inherited >= 0 ? [false, true] : [false]) {
        const { key, value } = bonusOf(p, inherited)
        if (key === 'blast') blast += value
        else b[key] = (b[key] || 0) + value
      }
      return { attack: powerOf(p), blast, pet: p }
    })
  return { b, allies }
}
export function training(p: Pet) {
  return [
    { key: 'lv', name: 'レベル', max: 20 + p.limit * 10, cost: Math.round(32 * p.lv ** 1.72), dust: 0 },
    { key: 'skill', name: 'スキル', max: 10, cost: 180 * p.skill ** 2, dust: p.skill - 1 },
    { key: 'evo', name: '進化', max: 3, cost: 900 * (p.evo + 1) ** 3, dust: 4 * (p.evo + 1) },
    {
      key: 'limit',
      name: '限界突破',
      max: 5,
      cost: 2400 * (p.limit + 1) ** 2,
      dust: 10 * (p.limit + 1),
    },
  ] as const
}
export function train(g: Game, p: Pet, i: number) {
  const action = training(p)[i]
  if (
    !action ||
    !g.pets.includes(p) ||
    p[action.key] >= action.max ||
    g.gold < action.cost ||
    g.dust < action.dust
  )
    return
  g.gold -= action.cost
  g.dust -= action.dust
  p[action.key]++
  log(g, names[p.species] + '　' + action.name + ' +1', p.rank)
}
