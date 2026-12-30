import { type Game } from './state'
export const key = 'eternal-tamer-v1'
export function load() {
  const json = localStorage.getItem(key)
  if (!json) return null
  const data: Game = JSON.parse(json)
  if (data.version !== 1 || !data.wave || !data.clears || !data.items || !data.pets)
    throw Error('未対応のセーブデータです')
  data.samples ??= []
  data.drops ??= []
  data.events = []
  return data
}
export function save(g: Game) {
  localStorage.setItem(key, JSON.stringify({ ...g, events: [] }))
}
