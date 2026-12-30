import { useEffect, useRef, useState } from 'react'
import { ScrollText } from 'lucide-react'
import { colors, ranks, stages } from '../data/world'
import type { Drop } from '../engine/state'
import { clock, Picture, useGame } from './common'

function DropRow({ item: d, notice = false }: { item: Drop; notice?: boolean }) {
  return (
    <div className="drop-line" style={{ color: colors[d.rank] }}>
      <Picture id={40 + d.slot} size={notice ? 46 : 31} />
      <div>
        <strong>
          {ranks[d.rank]}　{d.name}
        </strong>
        <small>
          {notice ? '装備ドロップ' : clock(d.at) + '　' + stages[d.stage].code}　·　{d.status}
          {d.dust > 0 && '　強化石 +' + d.dust}
        </small>
      </div>
    </div>
  )
}
export function DropNotice({ muted }: { muted: boolean }) {
  const { g } = useGame()
  const newest = g.drops[0]
  const seen = useRef(newest?.id)
  const [drops, show] = useState<Drop[]>([])
  useEffect(() => {
    if (muted) show([])
    else if (newest && newest.id !== seen.current) {
      const prev = seen.current
      const batch = g.drops.filter((d) => d.id > (prev ?? 0))
      show((old) => [...batch, ...old].slice(0, 2))
    }
    seen.current = newest?.id
  }, [g, newest, muted])
  useEffect(() => {
    if (!drops.length) return
    const timer = window.setTimeout(() => show([]), 3800)
    return () => window.clearTimeout(timer)
  }, [drops])
  return (
    <div className="drop-notices" role="status">
      {drops.map((item) => (
        <div
          key={item.id}
          className={'drop-banner' + (item.rank >= 3 ? ' precious' : '')}
          style={{ color: colors[item.rank] }}
        >
          <DropRow item={item} notice />
        </div>
      ))}
    </div>
  )
}
export function DropHistory() {
  const { g } = useGame()
  const [all, set] = useState(false)
  return (
    <section className="panel drop-history">
      <h3>
        <ScrollText />
        獲得履歴
        <button aria-pressed={!all} onClick={() => set(false)}>
          装備のみ
        </button>
        <button aria-pressed={all} onClick={() => set(true)}>
          すべて
        </button>
      </h3>
      <div className="history" key={String(all)}>
        {all ? (
          <>
            {!g.log.length && <small>狩りを開始しました</small>}
            {g.log.map((a, i) => (
              <div key={i} style={{ color: colors[a.rank] }}>
                <small>{clock(a.at)}</small>
                {a.text}
              </div>
            ))}
          </>
        ) : (
          <>
            {!g.drops.length && <small>装備のドロップを新しい順に60件表示します。</small>}
            {g.drops.map((item) => (
              <DropRow item={item} key={item.id} />
            ))}
          </>
        )}
      </div>
    </section>
  )
}
