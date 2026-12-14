export const NUMBER_COUNT = 20
export const ROUND_TIME_MS = 30_000
export const FOCUS_LEVELS = [
  { count: 20, seconds: 30 },
  { count: 20, seconds: 25 },
  { count: 25, seconds: 30 },
  { count: 25, seconds: 25 },
  { count: 30, seconds: 25 },
]

export function createFocusRound(now, { count = NUMBER_COUNT, seconds = ROUND_TIME_MS / 1000 } = {}, random = Math.random) {
  const numbers = Array.from({ length: count }, (_, index) => index + 1)
  for (let index = numbers.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1))
    ;[numbers[index], numbers[swap]] = [numbers[swap], numbers[index]]
  }
  return { numbers, next: 1, deadline: now + seconds * 1000, remaining: seconds * 1000, phase: 'playing', mistake: false }
}

export function updateFocusTime(round, now) {
  if (round.phase !== 'playing') return round
  const remaining = Math.max(0, round.deadline - now)
  return { ...round, remaining, phase: remaining === 0 ? 'lost' : 'playing' }
}

export function selectFocusNumber(round, number, now) {
  const current = updateFocusTime(round, now)
  if (current.phase !== 'playing') return current
  if (number !== current.next) return { ...current, mistake: true }
  return { ...current, next: current.next + 1, mistake: false, phase: number === current.numbers.length ? 'won' : 'playing' }
}
