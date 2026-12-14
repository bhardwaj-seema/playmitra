import { availableMoves, DIRECTIONS } from './gameLogic.js'
import { solvePuzzle } from './solver.js'

const SHAPES = ['diamond', 'heart', 'cross', 'circle']

export function shapeCells(size, shape) {
  const cells = new Set()
  for (let row = 0; row < size; row++) for (let col = 0; col < size; col++) {
    const x = (2 * col + 1 - size) / size
    const y = (size - 2 * row - 1) / size
    const heartY = -y
    const heartLobes = ((Math.abs(x) - 0.46) / 0.51) ** 2 + ((heartY + 0.47) / 0.48) ** 2 <= 1
    const heartPoint = heartY >= -0.48 && heartY <= 0.9 && Math.abs(x) <= (1 - heartY) * 0.67
    const inside = !shape ||
      (shape === 'diamond' && Math.abs(x) + Math.abs(y) <= 1.15) ||
      (shape === 'heart' && (heartLobes || heartPoint)) ||
      (shape === 'cross' && (Math.abs(x) <= 0.4 || Math.abs(y) <= 0.4)) ||
      (shape === 'circle' && x ** 2 + y ** 2 <= 0.92)
    if (inside) cells.add(row * size + col)
  }
  return cells
}

export function difficultyForLevel(level) {
  const name = level <= 3 ? 'Beginner' : level <= 7 ? 'Easy' : level <= 14 ? 'Medium' : level <= 24 ? 'Hard' : 'Expert'
  const size = 14 + Math.floor((level - 1) / 13)
  const count = 22 + Math.floor((level - 1) / 3)
  return {
    name, size, count, shape: SHAPES[(level - 1) % SHAPES.length],
    maxLength: 4,
    maxGrownLength: 10 + Math.floor((level - 1) / 12),
    targetCoverage: 0.84 + 0.06 * (level - 1) / 49,
    minBent: Math.ceil(count * (0.5 + 0.1 * (level - 1) / 49)),
    minTwiceBent: Math.floor(count * (0.1 + 0.1 * (level - 1) / 49)),
    minBlocked: Math.ceil(count * (0.35 + 0.15 * (level - 1) / 49)),
    timeLimit: 130 + level * 4,
  }
}

function randomForSeed(seed) {
  let state = 2166136261
  for (const char of String(seed)) {
    state ^= char.charCodeAt(0)
    state = Math.imul(state, 16777619)
  }
  return () => {
    state += 0x6d2b79f5
    let value = state
    value = Math.imul(value ^ value >>> 15, value | 1)
    value ^= value + Math.imul(value ^ value >>> 7, value | 61)
    return ((value ^ value >>> 14) >>> 0) / 4294967296
  }
}

function growPaths(board, size, random, maxLength, targetCoverage, allowed) {
  const occupied = new Set(board.flatMap((arrow) => arrow ? arrow.cells : []))
  while (occupied.size < Math.ceil(allowed.size * targetCoverage)) {
    const candidates = []
    board.forEach((arrow, index) => {
      if (!arrow || arrow.cells.length >= maxLength) return
      const last = arrow.cells[arrow.cells.length - 1]
      const row = Math.floor(last / size), col = last % size
      const headRow = Math.floor(index / size), headCol = index % size
      const [dr, dc] = DIRECTIONS[arrow.direction]
      for (const [r, c] of Object.values(DIRECTIONS)) {
        const nextRow = row + r, nextCol = col + c
        if (nextRow < 0 || nextRow >= size || nextCol < 0 || nextCol >= size) continue
        const next = nextRow * size + nextCol
        const inFront = dr ? nextCol === headCol && (nextRow - headRow) * dr > 0
          : nextRow === headRow && (nextCol - headCol) * dc > 0
        if (allowed.has(next) && !occupied.has(next) && !inFront) candidates.push({ index, next })
      }
    })
    let extended = false
    while (candidates.length) {
      const selected = Math.floor(random() * candidates.length)
      const { index, next } = candidates.splice(selected, 1)[0]
      const arrow = board[index]
      board[index] = { ...arrow, cells: [...arrow.cells, next] }
      if (solvePuzzle(board, size)) {
        occupied.add(next)
        extended = true
        break
      }
      board[index] = arrow
    }
    if (!extended) break
  }
  return occupied.size
}

export function generatePuzzle(seed, config) {
  const { size, count, maxLength: longest = 4, maxGrownLength = longest,
    targetCoverage = 0, minBent = 0, minTwiceBent = 0, minBlocked = 0, shape } = config
  if (!Number.isInteger(size) || size < 2 || !Number.isInteger(count) || count < 1) {
    throw new Error('Invalid Arrow Escape puzzle configuration.')
  }
  const allowed = shapeCells(size, shape)
  if (count * 2 > allowed.size) throw new Error('Invalid Arrow Escape puzzle configuration.')
  const random = randomForSeed(seed)
  const directions = Object.keys(DIRECTIONS)
  for (let attempt = 0; attempt < 250; attempt++) {
    const board = Array(size * size).fill(null)
    const occupied = new Set()
    for (let placed = 0; placed < count; placed++) {
      const candidates = []
      for (let index = 0; index < board.length; index++) {
        if (!allowed.has(index) || occupied.has(index)) continue
        for (const direction of directions) {
          const [dr, dc] = DIRECTIONS[direction]
          const tailRow = Math.floor(index / size) - dr
          const tailCol = index % size - dc
          if (tailRow < 0 || tailRow >= size || tailCol < 0 || tailCol >= size ||
              !allowed.has(tailRow * size + tailCol) || occupied.has(tailRow * size + tailCol)) continue
          let row = Math.floor(index / size) + dr, col = index % size + dc
          while (row >= 0 && row < size && col >= 0 && col < size && !occupied.has(row * size + col)) {
            row += dr
            col += dc
          }
          if (row < 0 || row >= size || col < 0 || col >= size) candidates.push({ index, direction, tail: tailRow * size + tailCol })
        }
      }
      if (!candidates.length) break
      const chosen = candidates[Math.floor(random() * candidates.length)]
      const cells = [chosen.index, chosen.tail]
      occupied.add(chosen.index)
      occupied.add(chosen.tail)
      const maxLength = 3 + Math.floor(random() * Math.max(1, longest - 2))
      const [dr, dc] = DIRECTIONS[chosen.direction]
      while (cells.length < maxLength && allowed.size - occupied.size > (count - placed - 1) * 2) {
        const last = cells[cells.length - 1]
        const row = Math.floor(last / size)
        const col = last % size
        const options = Object.values(DIRECTIONS).flatMap(([r, c]) => {
          const nextRow = row + r, nextCol = col + c
          if (nextRow < 0 || nextRow >= size || nextCol < 0 || nextCol >= size) return []
          const next = nextRow * size + nextCol
          const headRow = Math.floor(chosen.index / size), headCol = chosen.index % size
          const inFront = dr ? nextCol === headCol && (nextRow - headRow) * dr > 0
            : nextRow === headRow && (nextCol - headCol) * dc > 0
          return !allowed.has(next) || occupied.has(next) || inFront ? [] : [next]
        })
        if (!options.length) break
        const previous = cells[cells.length - 2]
        const turns = options.filter((next) => {
          const previousVertical = Math.floor(previous / size) !== row
          return previousVertical !== (Math.floor(next / size) !== row)
        })
        const choices = turns.length && random() < 0.8 ? turns : options
        const next = choices[Math.floor(random() * choices.length)]
        cells.push(next)
        occupied.add(next)
      }
      board[chosen.index] = { direction: chosen.direction, cells }
    }
    const arrows = board.filter(Boolean)
    if (arrows.length !== count) continue
    if (!solvePuzzle(board, size)) continue
    const coverage = growPaths(board, size, random, maxGrownLength, targetCoverage, allowed)
    if (coverage < Math.ceil(allowed.size * targetCoverage)) continue
    const turns = board.filter(Boolean).map(({ cells }) => cells.slice(2).filter((cell, i) =>
      (Math.floor(cells[i] / size) !== Math.floor(cells[i + 1] / size)) !==
      (Math.floor(cells[i + 1] / size) !== Math.floor(cell / size))).length)
    if (turns.filter((n) => n > 0).length >= minBent &&
        turns.filter((n) => n > 1).length >= minTwiceBent &&
        count - availableMoves(board, size).length >= minBlocked) return board
  }
  throw new Error('Could not generate a solvable Arrow Escape puzzle.')
}

export function dailySeed(date = new Date()) {
  return `daily-${date.toISOString().slice(0, 10)}`
}
