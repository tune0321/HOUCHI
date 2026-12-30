import { art } from './art'
import { useRef, useState } from 'react'
import { Check, Dices, Feather, ChevronRight } from 'lucide-react'
import { jobs } from '../data/world'
import './start.css'

function Featherwork() {
  return (
    <svg viewBox="0 0 112 36" fill="currentColor" aria-hidden="true">
      <path d="M111 18C76 17 75 1 48 6Q61 6 66 11C50 8 31 20 0 12Q28 23 52 15Q75 8 95 18C68 12 63 28 38 22Q57 32 77 20Q74 26 61 31Q76 30 83 21Q92 17 111 19Z" />
      <path d="M18 20 36 17 46 19 36 21ZM91 14 96 8 101 15 96 13Z" />
    </svg>
  )
}
function Emblem({ i }: { i: number }) {
  return (
    <svg
      className="emblem"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {i === 0 ? (
        <>
          <path d="M24 3Q18 9 6 10Q6 35 24 45Q42 35 42 10Q30 9 24 3Z" fill="#15253e" strokeWidth="2.5" />
          <path d="M24 8Q18 13 11 14Q11 31 24 40Q37 31 37 14Q30 13 24 8Z" />
          <path d="M24 9 27 20 35 22 27 24 24 38 21 24 13 22 21 20Z" fill="currentColor" stroke="none" />
        </>
      ) : i === 1 ? (
        <>
          <path d="M4 5Q4 11 15 10Q31 8 38 32Q37 42 44 44L4 5Z" />
          <path d="M6 8Q23 2 34 15Q41 22 40 38M6 42 41 7" strokeWidth="2.6" />
          <path d="M30 8 45 3 40 18 38 10ZM4 45 5 36 14 27 13 35 21 34 12 43Z" fill="currentColor" />
        </>
      ) : (
        <>
          <path d="M24 3 33 16 24 29 15 16ZM24 4V44M5 12Q16 48 43 12Q39 30 24 34Q9 30 5 12Z" />
          <path d="M24 8 30 16 24 24 18 16Z" fill="currentColor" />
          <path d="M8 4V12M4 8H12M40 4V12M36 8H44M19 39H29" />
        </>
      )}
    </svg>
  )
}
export function Title({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="ribbon">
      <i />
      {children}
      <i />
    </h2>
  )
}
export function Start({
  start,
  temporary,
}: {
  start: (name: string, job: number) => void
  temporary: boolean
}) {
  const [job, setJob] = useState(0),
    [name, setName] = useState('')
  const [error, setError] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  function begin() {
    if (name.trim()) start(name.trim(), job)
    else {
      setError(true)
      input.current?.focus()
    }
  }
  const pool = [
    'アステル',
    'リュカ',
    'セリス',
    'レオン',
    'ノエル',
    'アイリス',
    'アルカ',
    'ティナ',
    'シオン',
    'リーフ',
    'エルナ',
    'カイ',
  ]
  return (
    <main className="start">
      <div className="sparks">
        {Array.from({ length: 32 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 47) % 101) + '%',
              top: ((i * 31) % 100) + '%',
              animationDelay: -i * 0.77 + 's',
            }}
          />
        ))}
      </div>
      <header className="logo">
        <h1>Eternal Tamer</h1>
        <div>
          <Featherwork />
          エターナルテイマー
          <Featherwork />
        </div>
      </header>
      <Title>職業を選択</Title>
      <div className="classes">
        {jobs.map((j, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={job === i}
            className={'choice c' + i}
            onClick={() => setJob(i)}
          >
            <div className="image" style={{ backgroundImage: 'url(' + art('class', i) + ')' }} />
            <div className="frame">
              {[0, 1, 2, 3].map((k) => (
                <i key={k} />
              ))}
            </div>
            {job === i && (
              <span className="tick">
                <Check size="72%" strokeWidth={3} />
              </span>
            )}
            <div className="info">
              <div className="insignia">
                <Featherwork />
                <Emblem i={i} />
                <Featherwork />
              </div>
              <strong>{j.name}</strong>
              <div className="line" />
              <div className="desc">{j.summary}</div>
              <div className="tag">{j.tag}</div>
            </div>
          </button>
        ))}
      </div>
      <div className="entry">
        <div className="nameBox">
          <Feather size={21} />
          <input
            ref={input}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) begin()
            }}
            aria-label="プレイヤー名"
            placeholder={error ? '名前を入力してください' : 'プレイヤー名を入力'}
            maxLength={12}
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setError(false)
            }}
          />
          <button
            type="button"
            title="ランダムな名前"
            aria-label="ランダムな名前"
            onClick={() => {
              setName(
                pool[
                  (pool.indexOf(name) + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length
                ],
              )
              setError(false)
            }}
          >
            <Dices size={24} />
          </button>
        </div>
        <button type="button" className="begin" onClick={begin}>
          <span>冒険を始める</span>
          <ChevronRight />
        </button>
        {temporary && (
          <p className="guest-note" role="status">
            お試しプレイ · 進行状況は保存されません
          </p>
        )}
      </div>
    </main>
  )
}
