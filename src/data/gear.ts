import type { Bonus } from '../engine/state'
export const main = ['atk', 'def', 'hp', 'atk', 'def', 'hp', 'atk', 'def'] as const
export const affixes: [Bonus, string, number][] = [
  ['atk', '攻撃力', 6],
  ['hp', 'HP', 10],
  ['speed', '攻撃速度', 6],
  ['crit', '会心率', 3],
  ['critDmg', '会心ダメージ', 10],
  ['dodge', '回避率', 3],
  ['xp', '獲得経験値', 15],
  ['gold', '獲得ゴールド', 20],
  ['drop', '装備ドロップ', 10],
  ['egg', '卵ドロップ', 10],
]
export const gearOdds = [44, 8, 8, 8, 8, 8, 8, 8]
export function weighted(weights: number[], roll = Math.random()) {
  let left = roll * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < weights.length; i++) {
    left -= weights[i]
    if (left < 0) return i
  }
  return weights.length - 1
}
