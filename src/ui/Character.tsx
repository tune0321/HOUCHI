import { jobs } from '../data/world'
import { skills } from '../data/skills'
import { stats } from '../engine/stats'
import { labels, type Stat } from '../engine/state'
import { Title } from './Start'
import { useGame } from './common'
export function Character() {
  const { g, update } = useGame(),
    p = stats(g)
  return (
    <div className="split">
      <section className="panel">
        <Title>能力振り分け</Title>
        <h3>
          {jobs[g.job].name}　残り {g.points} pt
        </h3>
        {(Object.keys(labels) as Stat[]).map((k) => (
          <div className="row stat" key={k}>
            <span>{labels[k]}</span>
            <b>
              {+p[k].toFixed(2)}
              {['crit', 'critDmg', 'dodge'].includes(k) ? '%' : ''}
            </b>
            <small>+{g.alloc[k]}</small>
            <button
              disabled={
                !g.points ||
                (k === 'speed' && p.speed >= 3.8) ||
                (k === 'crit' && p.crit >= 85) ||
                (k === 'dodge' && p.dodge >= 65)
              }
              onClick={() => {
                g.alloc[k]++
                g.points--
                update()
              }}
            >
              ＋
            </button>
          </div>
        ))}
        <h4>装備・お供の報酬ボーナス</h4>
        <div className="metrics">
          {(['xp', 'gold', 'drop', 'egg'] as const).map((k, i) => (
            <small key={k}>
              {['経験値', 'ゴールド', '装備ドロップ', '卵ドロップ'][i]}　+{+p.b[k].toFixed(1)}%
            </small>
          ))}
        </div>
      </section>
      <section className="panel">
        <Title>自動スキル</Title>
        {skills[g.job].map((k) => (
          <div key={k.name} className={'skill ' + (g.lv < k.lv ? 'muted' : '')}>
            <h3>
              {k.name}
              <small>
                {g.lv < k.lv ? 'Lv.' + k.lv + ' 解放' : '習得済み'}　MP {k.cost} / {k.cd} 秒
              </small>
            </h3>
            {k.desc}
          </div>
        ))}
      </section>
    </div>
  )
}
