export interface Skill {
  name: string
  lv: number
  cd: number
  cost: number
  multiplier: number
  all?: boolean
  extra?: 'heal' | 'guard' | 'reflect' | 'dodge' | 'freeze' | 'speed'
  desc: string
}
export const skills: Skill[][] = [
  [
    { name: '盾撃', lv: 1, cd: 5, cost: 5, multiplier: 2.4, desc: '盾で攻撃力の240%のダメージ' },
    {
      name: '棘の鎧',
      lv: 2,
      cd: 11,
      cost: 7,
      multiplier: 0,
      extra: 'reflect',
      desc: '6秒間、被弾時に攻撃力の150%で反撃',
    },
    { name: '聖光', lv: 4, cd: 12, cost: 8, multiplier: 0, extra: 'heal', desc: '最大HPの30%を回復' },
    {
      name: '鉄壁',
      lv: 7,
      cd: 15,
      cost: 10,
      multiplier: 0,
      extra: 'guard',
      desc: '最大HPの40%の盾を展開',
    },
    {
      name: '大地裂斬',
      lv: 10,
      cd: 9,
      cost: 12,
      multiplier: 3.6,
      all: true,
      desc: '全体へ360%の衝撃波',
    },
  ],
  [
    { name: '二連射', lv: 1, cd: 4, cost: 5, multiplier: 1.1, desc: '110%の矢を2連射' },
    { name: '貫通矢', lv: 2, cd: 7, cost: 7, multiplier: 1.7, all: true, desc: '全体を170%で貫通' },
    {
      name: '風の歩み',
      lv: 4,
      cd: 12,
      cost: 8,
      multiplier: 0,
      extra: 'dodge',
      desc: '6秒間、回避率が40%アップ',
    },
    {
      name: '疾風',
      lv: 7,
      cd: 15,
      cost: 10,
      multiplier: 0,
      extra: 'speed',
      desc: '6秒間、攻撃速度が50%アップ',
    },
    {
      name: '星降る矢',
      lv: 10,
      cd: 10,
      cost: 14,
      multiplier: 3.1,
      all: true,
      desc: '全体に310%の矢の雨',
    },
  ],
  [
    {
      name: '火球',
      lv: 1,
      cd: 5,
      cost: 8,
      multiplier: 1.8,
      all: true,
      desc: '炎で全体に180%のダメージ',
    },
    {
      name: '氷槍',
      lv: 2,
      cd: 8,
      cost: 10,
      multiplier: 1.6,
      extra: 'freeze',
      desc: '160%の一撃と2秒の凍結',
    },
    { name: '雷撃', lv: 4, cd: 8, cost: 12, multiplier: 2, all: true, desc: '雷で全体に200%のダメージ' },
    {
      name: '魔力障壁',
      lv: 7,
      cd: 16,
      cost: 14,
      multiplier: 0,
      extra: 'guard',
      desc: '最大HPの40%の盾を展開',
    },
    {
      name: '流星群',
      lv: 10,
      cd: 12,
      cost: 18,
      multiplier: 3.5,
      all: true,
      desc: '全体に350%の炎を降らせる',
    },
  ],
]
