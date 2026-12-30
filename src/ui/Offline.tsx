import { art } from './art'
import { Modal, num, clock } from './common'
import { areas, colors, eggRanks, ranks, stages } from '../data/world'
import type { Report } from '../engine/offline'
import { gearName } from '../engine/equipment'
export function Offline({ report: r, close }: { report: Report; close: () => void }) {
  const s = stages[r.stage]
  return (
    <Modal title="放置狩りの成果" close={close}>
      <div
        className="vista"
        style={{
          backgroundImage: 'linear-gradient(#040c2155,#061027e6),url(' + art('land', s.area) + ')',
        }}
      >
        <h3>
          {s.code}　{areas[s.area]}
        </h3>
        {r.multiplier > 1 && <b>×{r.multiplier}　</b>}離席時間 {clock(r.elapsed)}　報酬対象{' '}
        {clock(r.seconds)}
      </div>
      <div className="metrics">
        <div>
          討伐数<strong>{num(r.kills)} 体</strong>
        </div>
        <div>
          経験値<strong>+{num(r.xp)}</strong>
        </div>
        <div>
          ゴールド<strong>+{num(r.gold)} G</strong>
        </div>
        <div>
          強化石<strong>+{num(r.dust)}</strong>
        </div>
      </div>
      <p>
        レベル +{r.levels}　装備 {r.items.length} 点　卵 {r.eggs.reduce((n, e) => n + e.count, 0)} 個
      </p>
      {r.eggs.map((e) => {
        const rank = eggRanks[+e.key.split('-')[1]]
        return (
          <div key={e.key} style={{ color: colors[rank] }}>
            {ranks[rank]}の卵 × {e.count}
          </div>
        )
      })}
      {!!r.items.length && (
        <details>
          <summary>獲得した装備を見る</summary>
          {r.items.map((x) => (
            <div key={x.id} style={{ color: colors[x.rank] }}>
              {ranks[x.rank]}　{gearName(x)}
            </div>
          ))}
        </details>
      )}
      <small>
        {r.kills
          ? '報酬は反映済みです。自動分解・所持上限超過分は強化石に変換しました。'
          : '討伐できた敵はいません。装備や狩り場を見直してみましょう。'}
      </small>
      <button className="wide gold" onClick={close}>
        冒険に戻る
      </button>
    </Modal>
  )
}
