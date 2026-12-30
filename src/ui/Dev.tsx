import { useState } from 'react'
import { names, slots, stages, ranks, eggRanks } from '../data/world'
import { makeGear } from '../engine/equipment'
import { grantPet, grantEgg } from '../engine/pets'
import { stats } from '../engine/stats'
import { key } from '../engine/save'
import { useGame } from './common'
export function Dev({
  fast,
  setFast,
  speed,
  setSpeed,
  reset,
}: {
  fast: boolean
  setFast: (on: boolean) => void
  speed: number
  setSpeed: (n: number) => void
  reset: () => void
}) {
  const { g, update, toast } = useGame()
  const [stage, S] = useState(g.stage),
    [rank, R] = useState(3),
    [slot, T] = useState(0),
    [pet, P] = useState(0),
    [grade, E] = useState(0),
    [lv, L] = useState(g.lv)
  const select = (label: string, options: string[], value: number, set: (v: number) => void) => (
    <select aria-label={label} value={value} onChange={(e) => set(+e.target.value)}>
      {options.map((s, i) => (
        <option key={i} value={i}>
          {s}
        </option>
      ))}
    </select>
  )
  function done() {
    update()
    toast('開発用の変更を反映しました')
  }
  return (
    <section className="panel">
      <h3>開発用ツール</h3>
      <div className="row controls">
        <button aria-pressed={fast} onClick={() => setFast(!fast)}>
          放置10倍速 {fast ? 'ON' : 'OFF'}
        </button>
        <small>戦闘中と離席中の両方に適用。再起動後も有効で、報酬は換算後12時間が上限です。</small>
      </div>
      <div className="row controls">
        戦闘速度{' '}
        {fast ? (
          <b>10倍固定</b>
        ) : (
          select('戦闘速度', ['1倍', '10倍', '100倍'], Math.log10(speed), (n) => setSpeed(10 ** n))
        )}
        <button
          onClick={() => {
            g.unlocked = 49
            done()
          }}
        >
          全ステージ解放
        </button>
      </div>
      <div className="row controls">
        <input
          type="number"
          min={1}
          max={9999}
          value={lv || ''}
          aria-label="レベル"
          onChange={(e) => L(+e.target.value)}
        />
        <button
          disabled={!Number.isInteger(lv) || lv < 1 || lv > 9999}
          onClick={() => {
            g.lv = lv
            g.xp = 0
            g.points = 3 * (lv - 1)
            for (const k in g.alloc) g.alloc[k as keyof typeof g.alloc] = 0
            g.hp = stats(g).hp
            g.mp = stats(g).mp
            done()
          }}
        >
          レベル変更・再配分
        </button>
      </div>
      <div className="row controls">
        {select(
          '付与ステージ',
          stages.map((s) => s.code),
          stage,
          S,
        )}
        {select('レアリティ', ranks, rank, R)}
        <button
          onClick={() => {
            g.gold += 1000000
            g.dust += 1000
            done()
          }}
        >
          100万G・1000石付与
        </button>
      </div>
      <div className="row controls">
        {select('装備部位', slots, slot, T)}
        <button
          onClick={() => {
            g.items.push(makeGear(g, stages[stage], rank, slot))
            done()
          }}
        >
          装備付与
        </button>
      </div>
      <div className="row controls">
        {select('モンスター選択', names, pet, P)}
        <button
          onClick={() => {
            grantPet(g, pet, rank)
            done()
          }}
        >
          モンスター付与
        </button>
      </div>
      <div className="row controls">
        {select(
          '卵の種類',
          eggRanks.map((r) => ranks[r] + 'の卵'),
          grade,
          E,
        )}
        <button
          onClick={() => {
            grantEgg(g, stage, grade, 10)
            done()
          }}
        >
          卵10個付与
        </button>
      </div>
      <button
        className="danger"
        onClick={() => {
          if (confirm('このブラウザのセーブデータを初期化しますか？ 元に戻せません。')) {
            reset()
            localStorage.removeItem(key)
            location.reload()
          }
        }}
      >
        セーブデータ初期化
      </button>
    </section>
  )
}
