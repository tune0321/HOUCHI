declare global {
  interface Window {
    eternalAssets?: Record<string, string>
  }
}
export function art(group: 'land' | 's' | 'class', index: number) {
  const key = group + index + '.webp'
  return window.eternalAssets?.[key] ?? '/art/' + key
}

// IDs 39–47 in the first sprite set are reserved for eggs and gear.
export const speciesArt = (id: number) => (id < 36 ? id + 3 : id + 12)
