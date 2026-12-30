import { speciesArt } from './art'
import { useState } from 'react'
import { names, colors } from '../data/world'
import { recipes, mutationChance, specialChance } from '../data/recipes'
import { traits, roles, effects } from '../data/monsters'
import { eligible, fuse, preview } from '../engine/fusion'
import { useGame, Picture, Modal } from './common'
import { Title } from './Start'
import { PetTile, Results } from './Pets'

export function Fusion() {
  const { g, update } = useGame()
  const [ids, choose] = useState<number[]>([]),
    [confirm, ask] = useState(false),
    [result, show] = useState<ReturnType<typeof fuse>>()
  const pool = g.pets.filter((p) => eligible(g, p)),
    [a, b] = ids.map((id) => pool.find((p) => p.id === id))
  const odds = a && b ? preview(a, b) : null
  const owned = new Set(g.pets.map((p) => p.species))
  return (
    <>
      <div className="split fusion">
        <section className="panel">
          <Title>親を2体選択</Title>
          <p>編成中またはロック中の仲間は選択できません。</p>
          {pool.length < 2 && <small>孵化で仲間を増やすか、編成やロックを解除してください。</small>}
          <div className="tiles">
            {pool.map((p) => (
              <PetTile
                key={p.id}
                p={p}
                active={ids.includes(p.id)}
                select={() =>
                  choose(
                    ids.includes(p.id) ? ids.filter((id) => id !== p.id) : [...ids.slice(0, 1), p.id],
                  )
                }
              />
            ))}
          </div>
        </section>
        <section className="panel">
          <Title>配合の祭壇</Title>
          <div className="row center">
            {[a, b].map((p, i) => (
              <div className="mini" key={i}>
                {p ? (
                  <PetTile p={p} select={() => choose(ids.filter((id) => id !== p.id))} />
                ) : (
                  <div className="empty" style={{ width: 110 }}>
                    親 {i + 1}
                  </div>
                )}
              </div>
            ))}
          </div>
          <h4>誕生候補 {odds?.special && <b>✦ 配合限定 {specialChance}%</b>}</h4>
          {odds ? (
            <div className="candidates">
              {odds.candidates.map((c) => (
                <div key={c.id} className="mini">
                  {owned.has(c.id) ? (
                    <>
                      <Picture id={speciesArt(c.id)} size={64} />
                      {names[c.id]}
                    </>
                  ) : (
                    <>
                      <span className="mystery" aria-hidden="true">
                        ?
                      </span>
                      シークレット
                    </>
                  )}
                  {odds.special === c.id && <div className="exclusive">配合限定</div>}
                  <div>
                    <b>{+c.rate.toFixed(1)}%</b>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <small>2体を選ぶと候補と確率が表示されます。</small>
          )}
          <p>
            未所持の候補はシークレットです。親のレベルと個体値の一部を受け継ぎ、どちらかの固有スキルを半分の効果で継承します。突然変異の確率は{' '}
            {mutationChance}%
            です。卵が水色に入るとレア度が1段階、金色なら2段階上がります（上限は超越）。
          </p>
          <button className="gold wide" disabled={!odds} onClick={() => ask(true)}>
            配合へ進む
          </button>
        </section>
      </div>
      {confirm && a && b && (
        <Modal title="配合の確認" close={() => ask(false)}>
          <p>以下の2体は消費され、元に戻せません。配合しますか？</p>
          {[a, b].map((p) => (
            <p key={p.id} style={{ color: colors[p.rank] }}>
              {p.fav ? '♥ お気に入り　' : ''}
              {names[p.species]}　Lv.{p.lv}　個体値 {p.iv}
            </p>
          ))}
          <div className="row center">
            <button onClick={() => ask(false)}>キャンセル</button>
            <button
              className="danger"
              onClick={() => {
                const r = fuse(g, a, b)
                ask(false)
                choose([])
                update()
                show(r)
              }}
            >
              2体を消費して配合
            </button>
          </div>
        </Modal>
      )}
      {result && (
        <Results
          title={
            result.pet.species === 35
              ? '突然変異！'
              : result.pet.species >= 30
                ? '限定種誕生！'
                : '配合成功'
          }
          results={[result]}
          close={() => show(undefined)}
        />
      )}
    </>
  )
}
export function Book() {
  const { g } = useGame()
  const [id, open] = useState(-1)
  return (
    <section className="panel">
      <Title>モンスター図鑑</Title>
      <h3>
        発見した仲間　{g.seen.length} / {names.length}
      </h3>
      <div className="tiles">
        {names.map((n, i) => (
          <button
            className={'tile ' + (g.seen.includes(i) ? '' : 'silhouette')}
            key={i}
            disabled={!g.seen.includes(i)}
            onClick={() => open(i)}
          >
            <Picture id={speciesArt(i)} />
            {g.seen.includes(i) ? n : '？？？'}
          </button>
        ))}
      </div>
      <h3>
        特殊配合レシピ　{g.recipes.length} / {recipes.length}
      </h3>
      {recipes.map(([a, b, c]) => {
        const known = g.recipes.includes(c)
        return (
          <div key={c} className={'row stat ' + (known ? '' : 'silhouette')}>
            <Picture id={speciesArt(a)} size={42} /> × <Picture id={speciesArt(b)} size={42} /> →{' '}
            <Picture id={speciesArt(c)} size={50} />
            <span>{known ? names[a] + ' × ' + names[b] + ' → ' + names[c] : '未発見'}</span>
          </div>
        )
      })}
      {id >= 0 && (
        <Modal title={names[id]} close={() => open(-1)}>
          <div className="altar">
            <Picture id={speciesArt(id)} size={170} />
            <h3>{roles[traits[id][1]]}</h3>
            <p>
              {traits[id][0]}　{effects[traits[id][2]]} {traits[id][3]}%
            </p>
            <small>{id === 35 ? '突然変異' : id >= 30 ? '配合限定' : '卵から孵化'}</small>
          </div>
        </Modal>
      )}
    </section>
  )
}
