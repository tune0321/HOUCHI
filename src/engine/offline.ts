import { config } from '../data/world'
import { simulate } from './combat'
import { type Game, log } from './state'

// Advance the saved snapshot and its time cursor together. The report is read-only.
export function resume(g: Game, now = Date.now(), multiplier: 1 | 10 = 1) {
  const elapsed = Math.floor((now - g.last) / 250) * 0.25
  if (elapsed <= 0) return
  const seconds = Math.min(config.offline, elapsed * multiplier)
  const { kills, totalXp, totalGold, dust, stage, uid, lv } = g
  const previous = { ...g.eggs }
  simulate(g, seconds, true)
  g.last += elapsed * 1000
  if (elapsed < 5) return
  const eggs = Object.entries(g.eggs)
    .map(([key, count]) => ({ key, count: count - (previous[key] || 0) }))
    .filter((row) => row.count)
  const items = g.items.filter((x) => x.id > uid)
  const report = {
    elapsed,
    seconds,
    multiplier,
    stage,
    kills: g.kills - kills,
    xp: g.totalXp - totalXp,
    gold: g.totalGold - totalGold,
    dust: g.dust - dust,
    levels: g.lv - lv,
    eggs,
    items,
  }
  g.events = []
  log(g, '放置狩り　' + report.kills + '体討伐　+' + report.gold + ' G', 2)
  return report
}
export type Report = NonNullable<ReturnType<typeof resume>>
