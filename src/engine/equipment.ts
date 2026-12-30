import { affixes, gearOdds, main, weighted } from '../data/gear'
import { config, ranks, bases, prefix, stages, type Stage } from '../data/world'
import { event, log, type Game, type Gear } from './state'
import { stats } from './stats'
export const gearName = (x: Gear) =>
  (x.slot === stages[x.stage].slot
    ? stages[x.stage].special
    : prefix[Math.floor(x.stage / 5)] + 'の' + bases[x.slot]) + (x.plus ? ' +' + x.plus : '')
export const price = (x: Gear) => (x.stage + 2) * (x.rank + 1) * 9
export const stones = (x: Gear) => 1 + x.rank * 2
export const cost = (x: Gear) => ({ gold: 60 * (x.plus + 1) ** 2 * (x.rank + 1), dust: x.plus })
export function makeGear(
  g: Game,
  s: Stage,
  rank = weighted(config.rarity),
  slot = (s.slot + weighted(gearOdds)) % 8,
): Gear {
  const pool = [...affixes],
    options: Gear['options'] = []
  for (let i = 0; i < rank; i++) {
    const [k, , max] = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
    options.push([k, Math.max(1, Math.round(max * (0.42 + Math.random() * 0.58) * (1 + rank * 0.09)))])
  }
  const base = { atk: 5, hp: 34, def: 4 }[main[slot]]
  const value = Math.round(base * (0.9 + Math.random() * 0.35) * (1 + rank * 0.32) * 1.075 ** s.i)
  return { id: ++g.uid, stage: s.i, slot, rank, value, options, plus: 0, locked: false }
}
export function storeGear(g: Game, x: Gear) {
  const r = x.rank,
    label = ranks[r] + '　' + gearName(x)
  const status = r <= g.salvage ? '自動分解' : g.items.length >= config.bag ? '満杯・分解' : '獲得'
  const dust = status === '獲得' ? 0 : stones(x)
  if (dust) g.dust += dust
  else g.items.push(x)
  g.drops.unshift({
    id: x.id,
    slot: x.slot,
    stage: x.stage,
    rank: r,
    at: g.time,
    name: gearName(x),
    status,
    dust,
  })
  if (g.drops.length > 60) g.drops.pop()
  log(g, status + ' ' + label, r)
  if (r >= 3) event(g, 'rare', label, r)
}
export function upgrade(g: Game, x: Gear) {
  const c = cost(x)
  if (!g.items.includes(x) || x.plus >= 20 || g.gold < c.gold || g.dust < c.dust) return
  g.gold -= c.gold
  g.dust -= c.dust
  x.plus++
}
export const freeGear = (g: Game, x: Gear) => !x.locked && !g.equipped.includes(x.id)
export function dispose(g: Game, x: Gear, sell: boolean) {
  if (!freeGear(g, x) || !g.items.includes(x)) return
  if (sell) g.gold += price(x)
  else g.dust += stones(x)
  g.items.splice(g.items.indexOf(x), 1)
}
export function equip(g: Game, x: Gear) {
  if (g.items.includes(x)) g.equipped[x.slot] = x.id
}
export function best(g: Game) {
  for (let pass = 0; pass < 2; pass++) {
    let value = stats(g).power
    for (const item of g.items) {
      const trial = stats(g, item).power
      if (trial > value) {
        equip(g, item)
        value = trial
      }
    }
  }
}
