import { support } from './pets'
import { jobs } from '../data/world'
import { type Game, type Gear, type Bonus } from './state'
import { main } from '../data/gear'
export function gearValue(x: Gear) {
  return Math.round(x.value * (1 + x.plus * 0.12))
}
export function stats(g: Game, trial?: Gear) {
  const j = jobs[g.job],
    a = g.alloc,
    l = g.lv - 1
  const b: Record<Bonus, number> = {
    hp: 0,
    mp: 0,
    atk: 0,
    def: 0,
    speed: 0,
    crit: 0,
    critDmg: 0,
    dodge: 0,
    xp: 0,
    gold: 0,
    drop: 0,
    egg: 0,
  }
  const flat = { atk: 0, hp: 0, def: 0 }
  for (const id of g.equipped) {
    const x = g.items.find((x) => x.id === id)
    if (!x || x.slot === trial?.slot) continue
    flat[main[x.slot]] += gearValue(x)
    for (const [k, v] of x.options) b[k] += v
  }
  if (trial) {
    flat[main[trial.slot]] += gearValue(trial)
    for (const [k, v] of trial.options) b[k] += v
  }
  const { b: aid, allies } = support(g)
  for (const k of ['hp', 'atk', 'crit', 'speed', 'gold', 'xp', 'drop', 'egg'] as const)
    b[k] += aid[k] || 0
  const hp = Math.round((j.hp * (1 + l * 0.09) + a.hp * 18 + flat.hp) * (1 + b.hp / 100)),
    mp = j.mp + l * 2 + a.mp * 6
  const atk = Math.round((j.atk * (1 + l * 0.084) + a.atk * 2 + flat.atk) * (1 + b.atk / 100))
  const def = Math.round(
    (j.def * (1 + l * 0.07) + a.def * 1.6 + flat.def) * (1 + (aid.guard || 0) / 100),
  )
  const speed = Math.min(3.8, j.speed * (1 + (b.speed + a.speed * 2) / 100))
  const crit = Math.min(85, j.crit + a.crit * 1.2 + b.crit),
    critDmg = 155 + a.critDmg * 4 + b.critDmg,
    dodge = Math.min(65, j.dodge + a.dodge * 0.85 + b.dodge)
  const power = Math.round(
    atk * speed * 7 * (1 + (crit * (critDmg - 100)) / 10000) +
      (hp * 0.28 + def * 4) * (1 + dodge / 100) +
      mp * 0.2 +
      allies.reduce((n, a) => n + a.attack * 3, 0),
  )
  return { hp, mp, atk, def, speed, crit, critDmg, dodge, power, b, aid, allies }
}
export type Stats = ReturnType<typeof stats>
