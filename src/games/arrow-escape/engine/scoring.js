export function calculateScore({ level, moves, seconds, hints, arrows }) {
  const base = 1000 + level * 100 + arrows * 40
  const efficiency = Math.max(0, moves - arrows) * 25
  const timePenalty = Math.floor(seconds) * 3
  return Math.max(100, base - efficiency - timePenalty - hints * 150 + (hints === 0 ? 300 : 0))
}
