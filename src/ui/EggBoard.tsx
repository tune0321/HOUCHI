import { useEffect, useRef } from 'react'
import { pockets, rows } from '../engine/board'
import type { Birth } from '../engine/pets'
import { art, speciesArt } from './art'
import './board.css'

const entry = 460,
  bounce = 350,
  stagger = 290
const convergence = 900
const landing = entry + rows * bounce
const pegY = (row: number) => 87 + row * 40
const pegX = (row: number, column: number) => 180 - row * 25 + column * 50
const spark = 'M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3 Z'

function FallingEgg({ birth, start }: { birth: Birth; start: number }) {
  const { path, slot } = birth.board
  const egg = useRef<SVGGElement>(null)

  // A contact point is one egg radius above the peg. Each hop is a parabola.
  const contacts = path.reduce((xs, dir) => [...xs, xs[xs.length - 1] + dir * 25], [180])
  useEffect(() => {
    let anim: number
    const zero = performance.now() + start
    const frame = (now: number) => {
      if (!egg.current) return
      const t = Math.max(0, now - zero)
      const step = Math.max(0, (t - entry) / bounce)
      const row = Math.min(rows - 1, Math.floor(step)),
        f = Math.min(1, step - row)
      const x = contacts[row] + path[row] * 25 * f
      const y =
        t < entry
          ? -20 + 87 * (t / entry) ** 2
          : pegY(row) - 20 + (row === rows - 1 ? 55 : 40) * f - 103 * f * (1 - f)
      const spin = path[row] * Math.sin(f * Math.PI) * 50
      egg.current.setAttribute('transform', `translate(${x} ${y}) rotate(${spin})`)
      if (t < landing) anim = requestAnimationFrame(frame)
    }
    anim = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(anim)
  }, [path, start])
  return (
    <>
      {path.map((_, i) => (
        <g key={i} transform={`translate(${contacts[i]} ${pegY(i)})`}>
          <g className="impact" style={{ animationDelay: start + entry + bounce * i + 'ms' }}>
            <circle r="17" stroke="#fff9c6" fill="none" />
            <path d={spark} fill="#fffec7" />
          </g>
        </g>
      ))}
      <g ref={egg} transform="translate(180 -20)">
        <g className="comet" style={{ animationDelay: start + landing + 'ms' }}>
          <circle r="26" fill="url(#halo)" />
          <image href={art('s', 39)} x="-18" y="-18" width="36" height="36" />
        </g>
      </g>
      <g transform={`translate(${contacts[rows]} 322)`} fill={pockets[slot] ? '#ffe07a' : '#a6e7ff'}>
        <g className="impact prize" style={{ animationDelay: start + landing + 'ms' }}>
          <circle r="29" fill="url(#halo)" />
          <path d={spark} />
          <path d={spark} transform="rotate(45) scale(1.36)" />
        </g>
      </g>
    </>
  )
}

export function EggBoard({ results, finish }: { results: Birth[]; finish: () => void }) {
  const drawn = results.slice(0, 6)
  const parents = results[0].parents
  const delay = parents ? convergence : 0
  const end = delay + landing + (drawn.length - 1) * stagger
  useEffect(() => {
    const timer = window.setTimeout(finish, end + 850)
    return () => window.clearTimeout(timer)
  }, [end, finish])
  return (
    <div className="board">
      <div className="board-surface">
        <svg viewBox="0 0 360 377" role="img" aria-label="卵が釘を跳ねて落ちる昇格抽選">
          <defs>
            <radialGradient id="pin" cx=".35" cy=".2">
              <stop stopColor="white" />
              <stop offset=".48" stopColor="#ffe697" />
              <stop offset="1" stopColor="#99612a" />
            </radialGradient>
            <radialGradient id="halo">
              <stop stopColor="#fffbcd" />
              <stop offset=".49" stopColor="#ffdf7a" stopOpacity=".66" />
              <stop offset="1" stopColor="#ffc665" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g opacity=".46" fill="none" stroke="#ccac70">
            <circle cx="180" cy="185" r="147" strokeDasharray="1 5" />
            <circle cx="180" cy="185" r="141" />
            <circle cx="180" cy="185" r="120" strokeDasharray="12 4" />
            <path d="M180 45L301 255H59Z M180 325L301 115H59Z" opacity=".4" />
            <path d="M6 282V32L32 6H328L354 32V282 M9 60V9H60M300 9H351V60" />
            <path
              d="M136 10L158 32H202L224 10M151 10L166 25H194L209 10"
              stroke="#ffdf96"
              strokeWidth="2"
            />
          </g>
          {Array.from({ length: 46 }, (_, i) => (
            <path
              key={i}
              d={spark}
              fill="#fff7b5"
              opacity={0.35 + (i % 4) * 0.15}
              transform={`translate(${18 + ((i * 101) % 324)} ${14 + ((i * 47) % 281)}) scale(${0.08 + (i % 5) * 0.055})`}
            />
          ))}
          {Array.from({ length: rows }, (_, r) =>
            Array.from({ length: r + 1 }, (_, i) => (
              <g key={i} transform={`translate(${pegX(r, i)} ${pegY(r)})`}>
                <circle r="8.2" stroke="#bf9f67" strokeWidth=".7" fill="#0e152a" />
                <circle r="5.6" fill="url(#pin)" />
              </g>
            )),
          )}
          {pockets.map((n, i) => (
            <g key={i} transform={`translate(${pegX(rows, i)} 302)`}>
              <rect
                x="-23"
                y="0"
                width="46"
                height="67"
                rx="6"
                fill={['#162945', '#18516c', '#784317'][n]}
                stroke={['#6983a7', '#7ae6ff', '#ffdb77'][n]}
              />
              {drawn.map(
                ({ board }, j) =>
                  board.slot === i && (
                    <rect
                      key={j}
                      x="-23"
                      width="46"
                      height="67"
                      rx="6"
                      fill="#fff6ae"
                      className="pocket-win"
                      style={{ animationDelay: delay + landing + j * stagger + 'ms' }}
                    />
                  ),
              )}
              <text
                y="55"
                textAnchor="middle"
                fill={['#cadcf7', '#aff8ff', '#ffeb9a'][n]}
                fontSize={n ? 23 : 15}
                fontWeight="bold"
              >
                {n ? '+' + n : '通常'}
              </text>
            </g>
          ))}
          {parents && (
            <g transform="translate(180 40)">
              {parents.map((id, i) => (
                <g
                  key={i}
                  className={i ? 'parent east' : 'parent west'}
                  style={{ animationDuration: convergence + 'ms' }}
                >
                  <circle r="30" stroke="#f4d184" fill="#0d1531" />
                  <image href={art('s', speciesArt(id))} x="-26" y="-26" width="52" height="52" />
                </g>
              ))}
              <g className="impact prize" style={{ animationDelay: convergence - 130 + 'ms' }}>
                <circle r="48" fill="url(#halo)" />
                <path fill="#ffffff" d={spark} transform="scale(2)" />
              </g>
            </g>
          )}
          {drawn.map((birth, index) => (
            <FallingEgg key={birth.pet.id} birth={birth} start={delay + index * stagger} />
          ))}
        </svg>
      </div>
      <div className="board-note">水色で1段階、金色で2段階昇格</div>
      {results.length > drawn.length && <small>全{results.length}個のうち先頭の6個を表示中</small>}
      <button onClick={finish}>演出スキップ</button>
    </div>
  )
}
