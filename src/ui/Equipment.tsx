import { useState } from 'react'
import { Lock, Unlock } from 'lucide-react'
import { affixes, main } from '../data/gear'
import { slots, ranks, colors, config } from '../data/world'
import { gearValue, stats } from '../engine/stats'
import {
  best,
  cost,
  dispose,
  equip,
  freeGear,
  gearName,
  price,
  stones,
  upgrade,
} from '../engine/equipment'
import { labels, type Gear } from '../engine/state'
import { Title } from './Start'
import { Picture, num, useGame, Modal } from './common'
import './collection.css'

function Details({ x }: { x: Gear }) {
  return (
    <div className={'detail r' + x.rank} style={{ color: colors[x.rank] }}>
      <Picture id={40 + x.slot} size={72} />
      <strong>{gearName(x)}</strong>
      <div>
        {ranks[x.rank]} · {slots[x.slot]}
      </div>
      <b>
        {labels[main[x.slot]]} +{gearValue(x)}
      </b>
      {x.options.map(([k, v]) => (
        <div key={k}>
          {affixes.find((a) => a[0] === k)?.[1]} +{v}%
        </div>
      ))}
    </div>
  )
}
export function Equipment() {
  const { g, update, toast } = useGame()
  const [order, sort] = useState(0),
    [id, set] = useState(0),
    [filter, select] = useState(-1),
    [sell, confirm] = useState<Gear[]>([]),
    [max, rank] = useState(0)
  const x = g.items.find((a) => a.id === id),
    old = g.items.find((a) => x && g.equipped[x.slot] === a.id)
  const candidates = g.items.filter((a) => freeGear(g, a) && a.rank <= max)
  const tile = (a: Gear | undefined, i: number) => (
    <button
      key={a?.id ?? -i}
      className={'tile r' + a?.rank}
      disabled={!a}
      style={a ? { color: colors[a.rank] } : {}}
      onClick={() => a && set(a.id)}
    >
      <Picture id={40 + i} />
      {a?.locked && <Lock size={14} />}
      <span>{a ? gearName(a) : slots[i]}</span>
    </button>
  )
  return (
    <>
      <div className="split">
        <section className="panel">
          <Title>装備中</Title>
          <div className="tiles four">
            {g.equipped.map((k, i) =>
              tile(
                g.items.find((a) => a.id === k),
                i,
              ),
            )}
          </div>
          <button
            className="gold wide"
            onClick={() => {
              const before = stats(g).power
              best(g)
              update()
              toast('戦闘力 +' + num(stats(g).power - before))
            }}
          >
            おまかせ最強装備
          </button>
          <div className="row controls">
            自動分解
            <select
              aria-label="自動分解"
              value={g.salvage}
              onChange={(e) => {
                g.salvage = +e.target.value
                update()
              }}
            >
              <option value={-1}>OFF</option>
              {ranks.map((n, i) => (
                <option value={i} key={n}>
                  {n}以下
                </option>
              ))}
            </select>
          </div>
          <small>新たに獲得した装備に適用。所持上限を超えた分は強化石に変換されます。</small>
          <div className="row controls">
            <select value={max} aria-label="一括売却対象" onChange={(e) => rank(+e.target.value)}>
              {ranks.map((n, i) => (
                <option key={n} value={i}>
                  {n}以下
                </option>
              ))}
            </select>
            <button disabled={!candidates.length} onClick={() => confirm(candidates)}>
              一括売却 ({candidates.length})
            </button>
          </div>
        </section>
        <section className="panel">
          <Title>所持装備</Title>
          <div className="row controls">
            {g.items.length} / {config.bag}
            <select aria-label="並べ替え" value={order} onChange={(e) => sort(+e.target.value)}>
              <option value={0}>新着順</option>
              <option value={1}>レア順</option>
              <option value={2}>強化値順</option>
            </select>
            <select aria-label="部位" value={filter} onChange={(e) => select(+e.target.value)}>
              <option value={-1}>全部位</option>
              {slots.map((n, i) => (
                <option value={i} key={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="tiles four">
            {g.items
              .filter((a) => !g.equipped.includes(a.id) && (filter < 0 || filter === a.slot))
              .sort(
                (a, b) =>
                  (order === 1 ? b.rank - a.rank : order === 2 ? b.plus - a.plus : 0) || b.id - a.id,
              )
              .map((a) => tile(a, a.slot))}
          </div>
          {!g.items.some((a) => !g.equipped.includes(a.id) && (filter < 0 || filter === a.slot)) && (
            <p>予備の装備はありません。戦闘で入手できます。</p>
          )}
        </section>
      </div>
      {x && (
        <Modal title="装備詳細" close={() => set(0)}>
          <div className="compare">
            {old && old !== x && (
              <div>
                装備中
                <Details x={old} />
              </div>
            )}
            <div>
              {x === old ? '装備中' : '選択中'}
              <Details x={x} />
            </div>
          </div>
          <div className="row center controls">
            <b>
              戦闘力 {num(stats(g).power)} → {num(stats(g, x).power)}
            </b>
            <button
              onClick={() => {
                x.locked = !x.locked
                update()
              }}
            >
              {x.locked ? <Lock /> : <Unlock />}
              {x.locked ? '解除' : 'ロック'}
            </button>
          </div>
          <button
            className="wide gold"
            onClick={() => {
              if (old === x) g.equipped[x.slot] = 0
              else equip(g, x)
              update()
              set(0)
            }}
          >
            {old === x ? '外す' : '装備する'}
          </button>
          <button
            className="wide"
            disabled={x.plus >= 20 || g.gold < cost(x).gold || g.dust < cost(x).dust}
            onClick={() => {
              upgrade(g, x)
              update()
            }}
          >
            {x.plus >= 20
              ? '最大強化'
              : '強化 +' + (x.plus + 1) + '　' + num(cost(x).gold) + ' G　強化石 ' + cost(x).dust}
          </button>
          <div className="row center controls">
            <button
              disabled={!freeGear(g, x)}
              onClick={() => {
                dispose(g, x, false)
                set(0)
                update()
                toast('強化石 +' + stones(x))
              }}
            >
              分解 +{stones(x)} 石
            </button>
            <button disabled={!freeGear(g, x)} onClick={() => confirm([x])}>
              売却 {num(price(x))} G
            </button>
          </div>
        </Modal>
      )}
      {!!sell.length && (
        <Modal title="売却確認" close={() => confirm([])}>
          <p>
            選んだ装備 {sell.length} 件を {num(sell.reduce((n, a) => n + price(a), 0))} G
            で売却しますか？
          </p>
          <button
            className="danger wide"
            onClick={() => {
              sell.forEach((a) => dispose(g, a, true))
              update()
              confirm([])
              set(0)
              toast('売却しました')
            }}
          >
            売却する
          </button>
        </Modal>
      )}
    </>
  )
}
