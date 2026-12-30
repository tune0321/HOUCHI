import { art } from './art'
import { eggWeights } from '../data/monsters'
import { gearOdds } from '../data/gear'
import { bases, prefix, config } from '../data/world'
import { useState } from 'react'
import { Map, Lock, Check, Crown, Timer, ScrollText, ChartNoAxesCombined } from 'lucide-react'
import { useGame, clock, Modal, num, Picture } from './common'
import { areas, stages, names, colors, ranks, eggRanks } from '../data/world'
import { skills } from '../data/skills'
import { enemyId, visit } from '../engine/state'
import { stats } from '../engine/stats'
export function StagePicker({ close }: { close: () => void }) {
  const { g, update } = useGame(),
    [idx, set] = useState(g.stage),
    s = stages[idx],
    p = stats(g)
  return (
    <Modal title="ステージ選択" close={close}>
      <select aria-label="エリア" value={s.area} onChange={(e) => set(+e.target.value * 5)}>
        {areas.map((n, i) => (
          <option value={i} key={n}>
            第{i + 1}章　{n}
            {i * 5 > g.unlocked ? '　未解放' : ''}
          </option>
        ))}
      </select>
      <div className="row tabs">
        {stages.slice(s.area * 5, s.area * 5 + 5).map((a) => (
          <button className={idx === a.i ? 'on' : ''} key={a.i} onClick={() => set(a.i)}>
            {a.i > g.unlocked ? <Lock /> : a.boss ? <Crown /> : g.clears[a.i] >= a.need && <Check />}
            {a.code}
          </button>
        ))}
      </div>
      <div
        className="vista"
        style={{
          backgroundImage: 'linear-gradient(#08102026,#060d21eb),url(' + art('land', s.area) + ')',
        }}
      >
        <h3>
          {s.code}　{s.title} {s.boss ? ' · BOSS' : ''}
        </h3>
        推奨戦闘力 {num(s.power)}　/　現在 {num(p.power)}
      </div>
      <div className="row center">
        {s.ids.map((id) => (
          <div key={id} className="mini">
            <Picture id={id + 3} />
            {names[id]}
          </div>
        ))}
      </div>
      <p>
        討伐目標　{Math.min(g.clears[idx], s.need)} / {s.need} 体　 ·　{num(s.xp * (1 + p.b.xp / 100))}{' '}
        EXP　 ·　{num(s.gold * (1 + p.b.gold / 100))} G / 体
      </p>
      <h4>ドロップ一覧</h4>
      <p>
        {s.special} などの装備　{(s.itemChance * (1 + p.b.drop / 100)).toFixed(2)}%
      </p>
      <p>
        {ranks[eggRanks[s.egg]]}の卵 など　{(s.eggChance * (1 + p.b.egg / 100)).toFixed(2)}%
      </p>
      <details>
        <summary>内訳と確率を見る</summary>
        <small>
          1体あたりの確率。装備と卵は独立に抽選します。通算2体目は装備、3・6・9体目は卵が確定します。
        </small>
        {gearOdds.map((v, k) => (
          <div key={k}>
            {k === 0 ? s.special : prefix[s.area] + 'の' + bases[(s.slot + k) % 8]}　
            {((v / 100) * s.itemChance * (1 + p.b.drop / 100)).toFixed(3)}%
          </div>
        ))}
        <p>装備獲得時　{config.rarity.map((v, k) => ranks[k] + v + '%').join(' ／ ')}</p>
        {eggWeights(idx).map((v, k) => (
          <div key={k}>
            {ranks[eggRanks[k]]}の卵　{((v / 100) * s.eggChance * (1 + p.b.egg / 100)).toFixed(4)}%
          </div>
        ))}
      </details>
      <button
        className="gold wide"
        disabled={idx > g.unlocked}
        onClick={() => {
          if (g.stage !== idx) visit(g, idx)
          update()
          close()
        }}
      >
        {idx > g.unlocked
          ? '前ステージのクリアで解放'
          : idx === g.stage
            ? 'ここで狩りを続ける'
            : '移動する'}
      </button>
    </Modal>
  )
}
export function Battle() {
  const { g, update } = useGame(),
    s = stages[g.stage],
    w = g.wave
  const [picker, set] = useState(false)
  const recent = g.events.filter((e) => g.time - e.at < 1.4)
  const fx = (type: string, target = -1) =>
    g.events.findLast((e) => e.type === type && e.target === target)
  const start = g.samples[0] ?? { time: 0, gold: 0, xp: 0, damage: 0 }
  const windowLength = Math.max(1, g.time - start.time)
  const values = [
    ['経験値 / 時', num(((g.totalXp - start.xp) * 3600) / windowLength)],
    ['ゴールド / 時', num(((g.totalGold - start.gold) * 3600) / windowLength)],
    ['討伐数', num(g.kills)],
    ['DPS', num((g.damage - start.damage) / windowLength)],
  ]
  return (
    <>
      <div className="stagebar row">
        <button onClick={() => set(true)}>
          <Map />
          ステージ選択
        </button>
        <div>
          <small>
            第 {s.area + 1} 章　{areas[s.area]}
          </small>
          <h3>
            {s.boss && 'BOSS · '}
            {s.code}　{s.title}
          </h3>
        </div>
        <button
          aria-pressed={g.auto}
          onClick={() => {
            g.auto = !g.auto
            update()
          }}
        >
          自動進行 <b>{g.auto ? 'ON' : 'OFF'}</b>
        </button>
      </div>
      <div className="arena">
        <div
          className="land"
          style={{
            backgroundImage: 'url(' + art('land', s.area) + ')',
            backgroundPosition: s.part * 25 + '% center',
            filter: [
              '',
              'hue-rotate(20deg)',
              'saturate(.8) hue-rotate(-22deg)',
              'sepia(.35)',
              'hue-rotate(-44deg) brightness(.76)',
            ][s.part],
          }}
        />
        <div className="mission">
          {g.clears[g.stage] >= s.need
            ? '✓ クリア済み　周回中'
            : '討伐　' + g.clears[g.stage] + ' / ' + s.need}
        </div>
        {g.unlocked > g.stage && !g.auto && (
          <button
            className="next"
            onClick={() => {
              visit(g, g.stage + 1)
              update()
            }}
          >
            次へ ›
          </button>
        )}
        <div className="allies">
          {g.party.map((id) => {
            const pet = g.pets.find((p) => p.id === id)!
            return (
              <div className="lunge" key={fx('ally', id)?.id ?? -id}>
                <Picture id={pet.species + 3} />
              </div>
            )
          })}
        </div>
        <div className="player unit">
          <div className="lunge" key={fx('strike')?.id}>
            <Picture id={g.job} />
          </div>
          {!!g.shield && <i className="shield" />}
        </div>
        {recent
          .filter((e) => e.type === 'strike' || e.type === 'skill' || e.type === 'ally')
          .map((e) => (
            <i key={e.id} className={'projectile job' + g.job + ' ' + e.type} />
          ))}
        <div className={'targets ' + (s.boss ? 'boss' : '')}>
          {w.hp.map((hp, i) => (
            <div key={i} className="unit">
              {!!hp && (
                <>
                  <div className="enemyName">
                    {names[enemyId(g, i)]}
                    <div>
                      <i style={{ width: (hp / s.hp) * 100 + '%' }} />
                    </div>
                  </div>
                  <div className="lunge" key={fx('enemy', i)?.id}>
                    <Picture id={enemyId(g, i) + 3} />
                  </div>
                </>
              )}
              {recent
                .filter((e) => e.target === i && ['hit', 'crit'].includes(e.type))
                .map((e) => (
                  <div key={e.id}>
                    <i className="cut" />
                    <strong style={{ marginLeft: ((e.id % 4) - 1.5) * 12 }} className={'fly ' + e.type}>
                      {e.type === 'crit' ? '✦' : ''}
                      {e.value}
                    </strong>
                  </div>
                ))}
            </div>
          ))}
        </div>
        {recent
          .filter((e) => ['hurt', 'loot', 'skill', 'drop'].includes(e.type))
          .map((e) => (
            <strong key={e.id} className={'fly ' + e.type}>
              {e.value}
            </strong>
          ))}
        {!!g.dead && <div className="fallen">戦闘不能　あと {Math.ceil(g.dead)} 秒で復活</div>}
      </div>
      <div className="skillstrip">
        {skills[g.job].map((k, i) => (
          <div key={i} className={k.lv > g.lv ? 'muted' : ''}>
            <b>{k.name}</b>
            <small>
              {k.lv > g.lv
                ? 'Lv.' + k.lv + ' 解放'
                : g.cool[i] > 0
                  ? Math.ceil(g.cool[i]) + ' 秒'
                  : '発動可能'}
            </small>
          </div>
        ))}
      </div>
      <div className="split reports">
        <section className="panel">
          <h3>
            <ChartNoAxesCombined />
            狩りの記録{' '}
            <small>
              <Timer size={14} /> {clock(g.time)}
            </small>
          </h3>
          <div title="直近60秒の経験値・ゴールド効率とDPS、累計討伐数" className="metrics">
            {values.map(([l, v]) => (
              <div key={l}>
                <small>{l}</small>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <h3>
            <ScrollText />
            獲得履歴
          </h3>
          <div className="history">
            {!g.log.length && <small>狩りを開始しました</small>}
            {g.log.map((a, i) => (
              <div key={i} style={{ color: colors[a.rank] }}>
                <small>{clock(a.at)}</small>
                {a.text}
              </div>
            ))}
          </div>
        </section>
      </div>
      {picker && <StagePicker close={() => set(false)} />}
    </>
  )
}
