import { art } from './ui/art'
import { resume, type Report } from './engine/offline'
import { Settings as Preferences } from './ui/Settings'
import { Offline } from './ui/Offline'
import { Fusion, Book } from './ui/Fusion'
import { Pets, Eggs } from './ui/Pets'
import { Equipment } from './ui/Equipment'
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Orbit,
  BookOpen,
  PawPrint,
  Egg,
  Shield,
  Swords,
  UserRound,
  Settings,
  Coins,
  Gem,
} from 'lucide-react'
import '@fontsource/cinzel-decorative/latin-700.css'
import { create, type Game } from './engine/state'
import { stats } from './engine/stats'
import { load, save } from './engine/save'
import { simulate } from './engine/combat'
import { config, jobs } from './data/world'
import { Start } from './ui/Start'
import { DropNotice } from './ui/DropHistory'
import { Battle } from './ui/Battle'
import { Character } from './ui/Character'
import { Context, Bar, num } from './ui/common'
import './ui/game.css'
const fastModeKey = 'eternal-tamer-dev-fast-idle'
function Play({ g, temporary }: { g: Game; temporary: boolean }) {
  const [tab, go] = useState(0),
    [, refresh] = useState(0),
    [message, setMessage] = useState(''),
    [failed, fail] = useState(false)
  const [report, show] = useState<Report>()
  const stopped = useRef(false),
    speed = useRef(1)
  const [fast, setFast] = useState(
    () => import.meta.env.DEV && !temporary && localStorage.getItem(fastModeKey) === 'on',
  )
  const fastRef = useRef(fast)
  const timer = useRef(0)
  function toast(s: string) {
    setMessage(s)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(''), 2100)
  }
  function persist() {
    if (temporary || stopped.current) return
    try {
      save(g)
      fail(false)
    } catch {
      fail(true)
    }
  }
  function update() {
    persist()
    refresh((v) => v + 1)
  }
  useEffect(() => {
    function restore() {
      if (document.hidden || stopped.current) return
      const report = resume(g, Date.now(), import.meta.env.DEV && fastRef.current ? 10 : 1)
      if (report) show(report)
      update()
    }
    const tick = () => {
      if (document.hidden || stopped.current) return
      const n = Math.floor((Date.now() - g.last) / 250)
      if (n >= 20) return restore()
      if (n > 0) {
        simulate(g, n * 0.25 * (import.meta.env.DEV ? (fastRef.current ? 10 : speed.current) : 1))
        g.last += n * 250
        refresh((v) => v + 1)
      }
    }
    const visibility = () => (document.hidden ? persist() : restore())
    restore()
    const interval = setInterval(tick, 125),
      autosave = setInterval(() => {
        if (!document.hidden) persist()
      }, 2500)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', persist)
    return () => {
      clearInterval(interval)
      clearInterval(autosave)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', persist)
    }
  }, [g, temporary])
  const p = stats(g)
  const notice = g.events.findLast((e) => e.type === 'notice' && g.time - e.at < 2)?.value
  const rare = g.events.findLast((e) => e.type === 'rare' && g.time - e.at < 3)
  const pages = [
    <Battle />,
    <Character />,
    <Equipment />,
    <Pets />,
    <Eggs />,
    <Fusion />,
    <Book />,
    <Preferences
      temporary={temporary}
      fast={fast}
      setFast={(on) => {
        if (!import.meta.env.DEV || temporary) return
        try {
          localStorage.setItem(fastModeKey, on ? 'on' : 'off')
          fastRef.current = on
          setFast(on)
          update()
        } catch {
          toast('開発設定を保存できません')
        }
      }}
      speed={speed.current}
      setSpeed={(v) => {
        speed.current = v
        update()
      }}
      reset={() => {
        stopped.current = true
        if (import.meta.env.DEV) localStorage.removeItem(fastModeKey)
      }}
    />,
  ]
  const nav = [
    ['戦闘', Swords],
    ['キャラクター', UserRound],
    ['装備', Shield],
    ['モンスター', PawPrint],
    ['孵化', Egg],
    ['配合', Orbit],
    ['図鑑', BookOpen],
    ['設定', Settings],
  ] as const
  return (
    <Context.Provider value={{ g, go, update, toast }}>
      <main className="game">
        <div className="wrap">
          <header className="hud">
            <div className="profile">
              <div className="avatar" style={{ backgroundImage: 'url(' + art('class', g.job) + ')' }} />
              <div>
                <small>
                  Lv.{g.lv}　{jobs[g.job].name}
                </small>
                <h3>{g.name}</h3>
                <b>戦闘力　{num(p.power)}</b>
              </div>
            </div>
            <div className="bars">
              <Bar label="HP" val={g.hp} max={p.hp} />
              <Bar label="MP" val={g.mp} max={p.mp} />
              <Bar label="EXP" val={g.xp} max={config.xp(g.lv)} />
            </div>
            <div className="money">
              <span>
                <Coins />
                {num(g.gold)} G
              </span>
              <span title="強化石">
                <Gem />
                {num(g.dust)}
              </span>
            </div>
          </header>
          {temporary && (
            <p role="status" className="guest-note">
              お試しプレイ中 · この画面を閉じると進行状況は消えます
            </p>
          )}
          {failed && <p role="alert">保存できません。ブラウザの空き容量と設定をご確認ください。</p>}
          {import.meta.env.DEV && fast && <p className="guest-note">開発モード　放置・戦闘 10倍速</p>}
          {pages[tab]}
        </div>
        <DropNotice muted={!!report || tab !== 0} />
        {report && <Offline report={report} close={() => show(undefined)} />}
        <nav>
          {nav.map(([label, Icon], i) => (
            <button
              key={i}
              aria-pressed={tab === i}
              onClick={() => {
                go(i)
                window.scrollTo(0, 0)
              }}
            >
              <Icon />
              {label}
              {((i === 1 && g.points > 0) || (i === 4 && Object.keys(g.eggs).length > 0)) && <i />}
            </button>
          ))}
        </nav>
        {rare && (
          <div key={rare.id} className="rare">
            ✦　{rare.value}　✦
          </div>
        )}
        {(message || notice) && <div className="toast">{message || notice}</div>}
      </main>
    </Context.Provider>
  )
}
function App({ initial, temporary }: { initial: Game | null; temporary: boolean }) {
  const [game, set] = useState(initial)
  return game ? (
    <Play g={game} temporary={temporary} />
  ) : (
    <Start temporary={temporary} start={(n, j) => set(create(n, j))} />
  )
}
const root = createRoot(document.getElementById('root')!)

// A temporary session never writes to the existing save, even if access changes later.
function startTemporary() {
  root.render(<App initial={null} temporary />)
}
function startSaved() {
  try {
    root.render(<App initial={load()} temporary={false} />)
  } catch (error) {
    if (error instanceof DOMException && error.name === 'SecurityError') return startTemporary()
    root.render(
      <main className="game">
        <section className="wrap panel">
          <p>セーブデータを読み込めません。既存のデータはそのまま残っています。</p>
          <button className="gold" onClick={startTemporary}>
            保存せずに試す
          </button>
        </section>
      </main>,
    )
  }
}
async function launch() {
  // Use one writer per browser origin. Some embedded browsers deny Web Locks.
  if (!navigator.locks) return startSaved()
  const waiting = new AbortController()
  const timer = window.setTimeout(() => {
    root.render(
      <main className="game">
        <section className="wrap panel">
          <p>別のタブで冒険中です。そのタブを閉じるとここで再開します。</p>
          <button
            className="gold"
            onClick={() => {
              waiting.abort()
              startTemporary()
            }}
          >
            このタブで保存せずに試す
          </button>
        </section>
      </main>,
    )
  }, 500)
  try {
    await navigator.locks.request('eternal-tamer-save', { signal: waiting.signal }, async () => {
      clearTimeout(timer)
      if (waiting.signal.aborted) return
      startSaved()
      await new Promise<void>((resolve) =>
        window.addEventListener('pagehide', () => resolve(), { once: true }),
      )
    })
  } finally {
    clearTimeout(timer)
  }
}
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload()
})
void launch().catch(startTemporary)
