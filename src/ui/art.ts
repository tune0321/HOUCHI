declare global {
  interface Window {
    eternalAssets?: Record<string, string>
  }
}
export function art(group: 'land' | 's' | 'class', index: number) {
  const key = group + index + '.webp'
  return window.eternalAssets?.[key] ?? '/art/' + key
}
