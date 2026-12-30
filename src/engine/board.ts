// Six independent bounces lead to seven pockets. Save the outcome before playback.
export const pockets = [2, 1, 0, 0, 0, 1, 2] as const
export const rows = pockets.length - 1
export function dropEgg(baseRank: number, random = Math.random) {
  let slot = 0
  const path = Array.from({ length: rows }, () => {
    const right = random() >= 0.5
    if (right) slot++
    return right ? 1 : -1
  })
  const rank = Math.min(6, baseRank + pockets[slot])
  return { baseRank, path, slot, rank, bonus: rank - baseRank }
}
