import { pools, stages } from './world'
export const roles = ['アタッカー', 'タンク', 'ヒーラー', 'バッファー', 'デバッファー', '収集支援']
export const effects = {
  gold: '獲得ゴールド',
  speed: '攻撃速度',
  heal: '3秒ごとにHP回復',
  blast: '全体攻撃',
  revive: '致死時に復活',
  guard: '防御力',
  weak: '敵の攻撃力低下',
  egg: '卵ドロップ',
  drop: '装備ドロップ',
  atk: '攻撃力',
  crit: '会心率',
  xp: '獲得経験値',
  hp: '最大HP',
}
export type Effect = keyof typeof effects
type Trait = [string, number, Effect, number]
export const traits: Trait[] = [
  ['金色の雫', 5, 'gold', 10],
  ['盗みの才', 5, 'drop', 8],
  ['群れの遠吠え', 3, 'speed', 6],
  ['疾風の爪', 0, 'blast', 70],
  ['花の祝福', 2, 'heal', 5],
  ['樹皮の盾', 1, 'guard', 10],
  ['森の叡智', 3, 'xp', 10],
  ['超音波', 4, 'weak', 6],
  ['岩石の壁', 1, 'guard', 14],
  ['宝玉の導き', 5, 'egg', 10],
  ['火の舞', 3, 'atk', 7],
  ['灼熱のブレス', 0, 'blast', 98],
  ['不死の翼', 2, 'revive', 22],
  ['雪の恵み', 2, 'heal', 4],
  ['雪崩', 0, 'blast', 80],
  ['凍てつく霧', 4, 'weak', 8],
  ['守護の誓い', 1, 'hp', 14],
  ['宝探し', 5, 'gold', 15],
  ['獅子の咆哮', 3, 'crit', 5],
  ['毒の海', 4, 'weak', 7],
  ['癒しの歌', 2, 'heal', 6],
  ['大海嘯', 0, 'blast', 115],
  ['天駆ける蹄', 3, 'speed', 9],
  ['天雷', 0, 'blast', 103],
  ['神の加護', 2, 'revive', 26],
  ['魔王の威圧', 4, 'weak', 9],
  ['堕天の契約', 3, 'atk', 10],
  ['終焉の息吹', 0, 'blast', 138],
  ['聖域', 1, 'hp', 18],
  ['星の導き', 5, 'egg', 15],
  ['水晶の毛皮', 5, 'gold', 20],
  ['紅蓮の疾走', 3, 'speed', 12],
  ['転生の炎', 0, 'blast', 165],
  ['鉄の鱗', 1, 'guard', 22],
  ['混沌の再生', 2, 'revive', 34],
  ['変異の力', 3, 'atk', 15],
  ['桜吹雪', 2, 'heal', 8],
  ['紫電の牙', 3, 'crit', 10],
  ['狐火の舞', 0, 'blast', 175],
  ['潮の贈り物', 5, 'egg', 22],
]
// Rows are egg grades, columns are the seven companion ranks.
export const hatchRates = [
  [58, 28, 11, 2.5, 0.45, 0.05, 0],
  [0, 20, 55, 20, 4.5, 0.45, 0.05],
  [0, 0, 12, 62, 22, 3.8, 0.2],
  [0, 0, 0, 12, 65, 22, 1],
  [0, 0, 0, 0, 10, 82, 8],
]
export function eggWeights(i: number) {
  const rates = [70, 22, 6, 1.8, 0.2].map((v) => v * 0.5)
  rates[stages[i].egg] += 50
  return rates
}
export function speciesPool(stage: number) {
  const s = stages[stage],
    ids = pools[s.area]
  return ids.map((id) => ({
    id,
    rate: 15 + (s.ids[0] === id ? (s.boss ? 40 : 30) : s.ids[1] === id ? 10 : 0),
  }))
}
