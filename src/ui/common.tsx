import { art } from './art'
import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { type Game } from '../engine/state'
import { Title } from './Start'
export const Context = createContext<{
  g: Game
  update: () => void
  go: (tab: number) => void
  toast: (s: string) => void
}>(null!)
export const useGame = () => useContext(Context)
export const num = (n: number) => Math.round(n).toLocaleString('ja-JP')
export const clock = (n: number) =>
  [Math.floor(n / 3600), Math.floor(n / 60) % 60, Math.floor(n) % 60]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
export function Picture({ id, size = 56 }: { id: number; size?: number }) {
  return <img width={size} height={size} src={art('s', id)} alt="" className="icon" />
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section className="panel">
        <button className="close" aria-label="閉じる" onClick={close}>
          <X size={20} />
        </button>
        <Title>{title}</Title>
        {children}
      </section>
    </dialog>
  )
}
export function Bar({ val, max, label }: { val: number; max: number; label: string }) {
  return (
    <div className={'bar ' + label}>
      <i style={{ width: Math.min(100, (100 * val) / max) + '%' }} />
      <b>{label}</b>
      <span>
        {num(val)} / {num(max)}
      </span>
    </div>
  )
}
