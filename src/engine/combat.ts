import { grantEgg } from './pets'
import { makeGear, storeGear } from './equipment'
import { stages, config, type Stage } from '../data/world'
import { skills } from '../data/skills'
import { wave, event, log, visit, type Game } from './state'
import { stats, type Stats } from './stats'

function reward(g: Game, s: Stage, p: Stats) {
  const xp = Math.round(s.xp * (1 + p.b.xp / 100)),
    gold = Math.round(s.gold * (1 + p.b.gold / 100))
  g.kills++
  g.xp += xp
  g.gold += gold
  g.totalXp += xp
  g.totalGold += gold
  event(g, 'loot', '+' + xp + ' EXP　+' + gold + ' G')
  if (g.kills === config.firstGear || Math.random() * 100 < s.itemChance * (1 + p.b.drop / 100))
    storeGear(g, makeGear(g, s))
  if (config.firstEggs.includes(g.kills) || Math.random() * 100 < s.eggChance * (1 + p.b.egg / 100))
    grantEgg(g, g.stage)
  g.clears[g.stage]++
  if (g.clears[g.stage] === s.need) {
    g.unlocked = Math.max(g.unlocked, Math.min(49, g.stage + 1))
    log(g, s.code + ' クリア！' + (s.i < 49 ? ' 次のステージを解放' : ' 全章制覇！'), 4)
    event(g, 'notice', s.i === 49 ? '全章制覇！' : 'STAGE CLEAR')
  }
  while (g.xp >= config.xp(g.lv)) {
    g.xp -= config.xp(g.lv)
    g.lv++
    g.points += 3
    p = stats(g)
    g.hp = p.hp
    g.mp = p.mp
    event(g, 'notice', 'LEVEL UP  ·  Lv.' + g.lv)
    log(g, 'Lv.' + g.lv + ' に上昇　能力ポイント +3', 2)
  }
  return p
}
export const dt = 0.25
// A whole wave stays on its original stage until the last enemy falls.
export function simulate(g: Game, seconds: number, stay = false) {
  let p = stats(g)
  for (let t = 0; t < Math.floor(seconds / dt); t++) {
    const s = stages[g.stage],
      w = g.wave
    if (g.time % 1 === 0) {
      g.samples.push({ time: g.time, xp: g.totalXp, gold: g.totalGold, damage: g.damage })
      if (g.samples.length > 60) g.samples.shift()
    }
    g.time += dt
    if (g.dead > 0) {
      g.dead -= dt
      if (!g.dead) {
        g.hp = p.hp
        g.mp = p.mp
        g.wave = wave(g.stage)
        g.attack = 0
      }
      continue
    }
    g.hp = Math.min(p.hp, g.hp)
    g.mp = Math.min(p.mp, g.mp + dt * p.mp * 0.052)
    for (const k of ['reflect', 'dodge', 'speed'] as const) g[k] = Math.max(0, g[k] - dt)
    g.cool = g.cool.map((v) => Math.max(0, v - dt))
    if (w.wait > 0) {
      w.wait -= dt
      if (!w.wait) {
        if (!stay && g.auto && g.stage < g.unlocked) visit(g, g.stage + 1)
        else g.wave = wave(g.stage, w.seq + 1)
      }
      continue
    }
    function hit(amount: number, all = false, crit = false) {
      for (let i = 0; i < w.hp.length; i++) {
        if (w.hp[i] <= 0) continue
        const dmg = Math.round(amount * (crit ? p.critDmg / 100 : 1))
        g.damage += Math.min(w.hp[i], dmg)
        w.hp[i] = Math.max(0, w.hp[i] - dmg)
        event(g, crit ? 'crit' : 'hit', String(dmg), i)
        if (!w.hp[i]) p = reward(g, s, p)
        if (!all) return
      }
    }
    g.attack -= dt
    if (g.attack <= 0) {
      event(g, 'strike', '')
      hit(p.atk, false, Math.random() * 100 < p.crit)
      g.attack += Math.max(dt, 1 / p.speed / (g.speed ? 1.5 : 1))
    }
    const skillList = skills[g.job]
    for (let i = 0; i < skillList.length && w.hp.some(Boolean); i++) {
      const k = skillList[i]
      if (k.lv > g.lv || g.cool[i] > 0 || g.mp < k.cost || (k.extra === 'heal' && g.hp > p.hp * 0.76))
        continue
      g.cool[i] = k.cd
      g.mp -= k.cost
      event(g, 'skill', k.name)
      if (k.extra === 'guard') g.shield = Math.round(p.hp * 0.4)
      else if (k.extra === 'heal') g.hp = Math.min(p.hp, g.hp + Math.round(p.hp * 0.3))
      else if (k.extra === 'freeze') w.freeze = 2
      else if (k.extra) g[k.extra] = 6
      if (k.multiplier) hit(p.atk * k.multiplier, k.all)
      if (g.job === 1 && i === 0) hit(p.atk * k.multiplier)
      break
    }
    g.petClock -= dt
    if (g.petClock <= 0) {
      g.petClock = 3
      g.hp = Math.min(p.hp, g.hp + Math.round((p.hp * (p.aid.heal || 0)) / 100))
      for (const a of p.allies) {
        if (!w.hp.some(Boolean)) break
        event(g, 'ally', '', a.pet.id)
        hit(a.attack)
        if (a.blast) hit((a.attack * a.blast) / 100, true)
      }
    }
    if (w.freeze > 0) w.freeze -= dt
    else w.attack -= dt
    if (w.attack <= 0) {
      w.attack = 1.75
      w.hp.forEach((v, i) => {
        if (v <= 0 || g.hp <= 0 || !w.hp[i]) return
        event(g, 'enemy', '', i)
        if (Math.random() * 100 < p.dodge + (g.dodge ? 40 : 0)) {
          event(g, 'hurt', 'MISS')
          return
        }
        // From chapter three, part of the mitigated hit penetrates barriers.
        const attack = s.atk * (1 - Math.min(0.6, (p.aid.weak || 0) / 100))
        const floor = s.pressure ? attack * (0.15 + 0.02 * s.pressure) : s.atk * 0.12
        const raw = Math.max(Math.ceil(floor), Math.round(attack) - p.def)
        const pierce = s.pressure ? Math.ceil(raw * (0.15 + 0.04 * s.pressure)) : 0
        const blocked = Math.min(raw - pierce, g.shield)
        const dmg = raw - blocked
        g.shield -= blocked
        g.hp = Math.max(0, g.hp - dmg)
        event(g, 'hurt', dmg ? '−' + dmg : '防御')
        if (g.hp && g.reflect) hit(1.5 * p.atk)
      })
    }
    if (!g.hp && Math.random() * 100 < Math.min(80, p.aid.revive || 0)) {
      g.hp = Math.ceil(p.hp * 0.6)
      event(g, 'notice', 'お供の力で復活！')
    }
    if (!g.hp) {
      g.dead = 6
      g.shield = 0
      log(g, '戦闘不能　6秒後に復活')
    } else if (!w.hp.some(Boolean)) {
      g.hp = Math.min(p.hp, g.hp + Math.round(p.hp * 0.09))
      w.wait = 0.75
    }
  }
}
