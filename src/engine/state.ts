import { jobs, stages } from '../data/world'
export type Stat = 'hp' | 'mp' | 'atk' | 'def' | 'speed' | 'crit' | 'critDmg' | 'dodge'
export const labels: Record<Stat, string> = {
  hp: 'HP',
  mp: 'MP',
  atk: '攻撃力',
  def: '防御力',
  speed: '攻撃速度',
  crit: 'クリティカル率',
  critDmg: 'クリティカルダメージ',
  dodge: '回避率',
}
export type Bonus = Stat | 'xp' | 'gold' | 'drop' | 'egg'
export type Gear = {
  id: number
  stage: number
  slot: number
  rank: number
  value: number
  options: [Bonus, number][]
  plus: number
  locked: boolean
}
export type Drop = Pick<Gear, 'id' | 'slot' | 'rank' | 'stage'> & {
  at: number
  name: string
  status: '獲得' | '自動分解' | '満杯・分解'
  dust: number
}
export type Pet = {
  id: number
  species: number
  rank: number
  lv: number
  iv: number
  skill: number
  evo: number
  limit: number
  fav: boolean
  locked: boolean
  inherited: number
}
export function wave(stage: number, seq = 0) {
  const s = stages[stage]
  return {
    hp: Array(s.boss ? 1 : 2 + Number(s.part === 3)).fill(s.hp) as number[],
    seq,
    attack: s.pressure === 0 ? 1.6 : s.pressure < 4 ? 1.5 : 1.25,
    wait: 0,
    freeze: 0,
  }
}
export function create(name: string, job: number) {
  const j = jobs[job]
  return {
    version: 1,
    name,
    job,
    lv: 1,
    hp: j.hp,
    mp: j.mp,
    gold: 0,
    dust: 0,
    xp: 0,
    points: 0,
    alloc: { hp: 0, mp: 0, atk: 0, def: 0, speed: 0, crit: 0, critDmg: 0, dodge: 0 },
    stage: 0,
    unlocked: 0,
    clears: Array(50).fill(0) as number[],
    auto: false,
    wave: wave(0),
    cool: [1, 2, 3, 4, 5],
    attack: 0,
    dead: 0,
    shield: 0,
    reflect: 0,
    dodge: 0,
    speed: 0,
    petClock: 0,
    samples: [] as { time: number; xp: number; gold: number; damage: number }[],
    kills: 0,
    time: 0,
    totalXp: 0,
    totalGold: 0,
    damage: 0,
    last: Date.now(),
    uid: 0,
    items: [] as Gear[],
    drops: [] as Drop[],
    equipped: Array(8).fill(0) as number[],
    salvage: -1,
    pets: [] as Pet[],
    party: [] as number[],
    eggs: {} as Record<string, number>,
    seen: [] as number[],
    recipes: [] as number[],
    log: [] as { at: number; text: string; rank: number }[],
    events: [] as { id: number; type: string; value: string; target: number; at: number }[],
    skip: false,
  }
}
export type Game = ReturnType<typeof create>
export function event(g: Game, type: string, value: string, target = -1) {
  g.events.push({ id: ++g.uid, type, value, target, at: g.time })
  if (g.events.length > 20) g.events.shift()
}
export function log(g: Game, text: string, rank = 0) {
  g.log.unshift({ at: g.time, text, rank })
  g.log.length = Math.min(60, g.log.length)
}
export function visit(g: Game, n: number) {
  if (n < 0 || n > g.unlocked || !stages[n]) return
  g.stage = n
  g.wave = wave(n)
}
export function enemyId(g: Game, idx: number) {
  const ids = stages[g.stage].ids
  return ids[(idx + g.wave.seq) % ids.length]
}
