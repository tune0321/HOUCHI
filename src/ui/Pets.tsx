import { speciesArt } from './art'
import { EggBoard } from './EggBoard'
import { useState, useCallback } from 'react'
import { Heart, Lock, Unlock } from 'lucide-react'
import { eggRanks, colors, config, areas, names, ranks, stages } from '../data/world'
import { roles, traits, effects, hatchRates, speciesPool } from '../data/monsters'
import { type Pet } from '../engine/state'
import {
  hatch,
  train,
  training,
  bonusOf,
  powerOf,
  toggleParty,
  release,
  type Birth,
  hatchAll,
} from '../engine/pets'
import { Title } from './Start'
import { Picture, Modal, useGame, num } from './common'
export function PetTile({
  p,
  select,
  active = false,
}: {
  p: Pet
  select: () => void
  active?: boolean
}) {
  return (
    <button
      className={'tile r' + p.rank + (active ? ' on' : '')}
      style={{ color: colors[p.rank] }}
      onClick={select}
    >
      <Picture id={speciesArt(p.species)} />
      <span>
        {p.fav ? '♥ ' : ''}
        {names[p.species]}
      </span>
      <small>
        Lv.{p.lv} · 個体値 {p.iv}
      </small>
      {p.locked && <Lock size={14} />}
    </button>
  )
}
export function PetInfo({ p }: { p: Pet }) {
  return (
    <div className={'detail r' + p.rank} style={{ color: colors[p.rank] }}>
      <Picture id={speciesArt(p.species)} size={100} />
      <strong>
        {names[p.species]}　Lv.{p.lv}
      </strong>
      <div>
        {ranks[p.rank]} · {roles[traits[p.species][1]]}
      </div>
      <b>
        攻撃力 {powerOf(p)}　個体値 {p.iv}/100
      </b>
      {(p.inherited >= 0 ? [false, true] : [false]).map((v) => {
        const { key, title, value } = bonusOf(p, v)
        return (
          <div key={String(v)}>
            {v ? '継承 · ' : ''}
            {title}　{effects[key]} {value}%
          </div>
        )
      })}
    </div>
  )
}
export function Pets() {
  const { g, update, toast } = useGame()
  const [id, set] = useState(0),
    [fav, favorites] = useState(false)
  const p = g.pets.find((a) => a.id === id),
    party = g.party.includes(id)
  return (
    <>
      <section className="panel">
        <Title>お供編成</Title>
        <div className="tiles trio">
          {[0, 1, 2].map((i) => {
            const a = g.pets.find((m) => m.id === g.party[i])
            return a ? (
              <PetTile p={a} key={i} select={() => set(a.id)} />
            ) : (
              <div key={i} className="empty">
                未編成
              </div>
            )
          })}
        </div>
        <div className="row controls">
          <h3>
            モンスター　{g.pets.length} / {config.stable}
          </h3>
          <button aria-pressed={fav} onClick={() => favorites(!fav)}>
            <Heart size={16} />
            お気に入り
          </button>
        </div>
        {!g.pets.length && <p>敵が落とす卵を「孵化」で開けて仲間にしましょう。</p>}
        <div className="tiles">
          {g.pets
            .filter((a) => !g.party.includes(a.id) && (!fav || a.fav))
            .reverse()
            .map((a) => (
              <PetTile p={a} key={a.id} select={() => set(a.id)} />
            ))}
        </div>
      </section>
      {p && (
        <Modal title="仲間の育成" close={() => set(0)}>
          <PetInfo p={p} />
          <div className="row center">
            <button
              aria-label="お気に入り"
              aria-pressed={p.fav}
              onClick={() => {
                p.fav = !p.fav
                update()
              }}
            >
              <Heart size={18} fill={p.fav ? 'currentColor' : 'none'} />
            </button>
            <button
              aria-label="ロック"
              aria-pressed={p.locked}
              onClick={() => {
                p.locked = !p.locked
                update()
              }}
            >
              {p.locked ? <Lock size={18} /> : <Unlock size={18} />}
            </button>
            <button
              className="gold"
              disabled={!party && g.party.length === 3}
              onClick={() => {
                toggleParty(g, p)
                update()
                set(0)
              }}
            >
              {party ? '編成から外す' : g.party.length === 3 ? '編成上限' : 'お供に編成'}
            </button>
          </div>
          <p>
            所持　{num(g.gold)} G　強化石 {num(g.dust)}
          </p>
          {training(p).map((a, i) => (
            <div className="row stat" key={a.key}>
              <span>
                {a.name} {p[a.key]} / {a.max}
              </span>
              <button
                disabled={g.gold < a.cost || g.dust < a.dust || p[a.key] >= a.max}
                onClick={() => {
                  train(g, p, i)
                  update()
                }}
              >
                {p[a.key] >= a.max
                  ? 'MAX'
                  : '＋ ' + num(a.cost) + ' G' + (a.dust ? ' · ' + a.dust + ' 石' : '')}
              </button>
            </div>
          ))}
          <small>進化で攻撃力とスキル効果が上昇。限界突破で攻撃力とレベル上限が上昇します。</small>
          <button
            className="wide danger"
            disabled={party || p.fav || p.locked}
            onClick={() => {
              if (confirm(names[p.species] + 'と別れて強化石を受け取りますか？')) {
                release(g, p)
                set(0)
                update()
                toast('強化石 +' + (p.rank + 1))
              }
            }}
          >
            お別れ
          </button>
        </Modal>
      )}
    </>
  )
}

export function Results({
  results,
  close,
  title,
}: {
  results: Birth[]
  close: () => void
  title: string
}) {
  const { g } = useGame(),
    [show, set] = useState(g.skip)
  const finish = useCallback(() => set(true), [])
  const promoted = results.filter((r) => r.board.bonus).length
  return (
    <Modal title={show ? title : '星降りの祭壇'} close={show ? close : finish}>
      {!show ? (
        <EggBoard results={results} finish={finish} />
      ) : (
        <>
          <p className="birth-title" role="status">
            {results.length}体誕生　{promoted > 0 ? '✦ ' + promoted + '体昇格！' : ''}
          </p>
          <div className={results.length > 1 ? 'tiles born' : 'single born'}>
            {results.map(({ pet: p, fresh, board }) => (
              <div
                className={'detail r' + p.rank + (board.bonus ? ' promoted' : '')}
                key={p.id}
                style={{ color: colors[p.rank] }}
              >
                {!!board.bonus && (
                  <b className="promotion">
                    {ranks[board.baseRank]} → {ranks[p.rank]}
                    <br />✦ {board.bonus}段階昇格
                  </b>
                )}
                {fresh && <b>NEW</b>}
                <Picture size={results.length > 1 ? 78 : 142} id={speciesArt(p.species)} />
                {ranks[p.rank]}
                <div>{names[p.species]}</div>
                <small>個体値 {p.iv}</small>
                {p.inherited >= 0 && <div>継承　{traits[p.inherited][0]}</div>}
              </div>
            ))}
          </div>
          <button className="gold wide" onClick={close}>
            閉じる
          </button>
        </>
      )}
    </Modal>
  )
}
export function Eggs() {
  const { g, update, go } = useGame()
  const [id, set] = useState(''),
    [result, show] = useState<Birth[]>([])
  const keys = Object.keys(g.eggs)
  const key = g.eggs[id] ? id : keys[0]
  const [i, grade] = (key || '0-0').split('-').map(Number)
  const s = stages[i],
    r = eggRanks[grade],
    count = g.eggs[key] || 0,
    space = Math.max(0, config.stable - g.pets.length)
  const total = Object.values(g.eggs).reduce((a, b) => a + b, 0)
  function open(n: number | 'all') {
    const res = n === 'all' ? hatchAll(g) : hatch(g, key, n)
    if (res.length) show(res)
    update()
  }
  return (
    <>
      <div className="split">
        <section className="panel">
          <Title>所持している卵</Title>
          {!!total && (
            <>
              <button className="gold wide" disabled={!space} onClick={() => open('all')}>
                すべての卵を一括孵化（{Math.min(space, total)}個）
              </button>
              <p>
                <small>
                  全ステージ・全種類　計{total}個 ／ 空き{space}枠
                  {total > space && <>。高レアの卵から孵化し、残り{total - space}個は保管します。</>}
                </small>
              </p>
            </>
          )}
          {!key && (
            <>
              <p>卵は戦闘で手に入ります。最初の3体を討伐すると、必ず1個入手できます。</p>
              <button className="gold wide" onClick={() => go(0)}>
                戦闘に戻る
              </button>
            </>
          )}
          <div className="tiles clutch">
            {keys.map((k) => {
              const [n, t] = k.split('-').map(Number)
              return (
                <button
                  key={k}
                  className={'tile r' + eggRanks[t] + ' egg' + t + (k === key ? ' on' : '')}
                  style={{ color: colors[eggRanks[t]] }}
                  onClick={() => {
                    set(k)
                    if (window.innerWidth <= 760)
                      document.querySelector('.hatch-panel')?.scrollIntoView({ block: 'start' })
                  }}
                >
                  <Picture id={39} />
                  {ranks[eggRanks[t]]}の卵
                  <small>
                    {stages[n].code}　× {g.eggs[k]}
                  </small>
                </button>
              )
            })}
          </div>
        </section>
        <section className="panel hatch-panel">
          <Title>孵化の祭壇</Title>
          {key ? (
            <>
              <div className={'altar r' + r + ' egg' + grade} style={{ color: colors[r] }}>
                <Picture id={39} size={138} />
                <h3>
                  {ranks[r]}の卵 × {count}
                </h3>
                {areas[s.area]}　{s.code}
              </div>
              <div className="row center controls">
                <button className="gold" disabled={!space} onClick={() => open(1)}>
                  1個孵化
                </button>
                <button disabled={space < 10 || count < 10} onClick={() => open(10)}>
                  10個孵化
                </button>
                <button disabled={!space} onClick={() => open(count)}>
                  一括孵化
                </button>
              </div>
              <small>選択した卵を空き枠まで孵化します。空き {space} 枠</small>
              <label className="row">
                <input
                  type="checkbox"
                  checked={g.skip}
                  onChange={() => {
                    g.skip = !g.skip
                    update()
                  }}
                />
                演出をスキップ
              </label>
              <h4>排出確率（昇格前）</h4>
              <small>
                釘に当たって入る場所で追加昇格。＋1は18.75%、＋2は3.125%です。最高は超越です。
              </small>
              <div className="tiles four">
                {speciesPool(i).map((m) => (
                  <div className="mini" key={m.id}>
                    <Picture id={speciesArt(m.id)} size={46} />
                    {names[m.id]}
                    <div>{m.rate}%</div>
                  </div>
                ))}
              </div>
              <p className="rates">
                {hatchRates[grade].map((v, k) =>
                  v ? (
                    <span key={k} style={{ color: colors[k] }}>
                      {ranks[k]} {v}%
                    </span>
                  ) : null,
                )}
              </p>
            </>
          ) : (
            <div className="empty">卵を入手すると孵化できます</div>
          )}
        </section>
      </div>
      {!!result.length && <Results title="孵化結果" results={result} close={() => show([])} />}
    </>
  )
}
