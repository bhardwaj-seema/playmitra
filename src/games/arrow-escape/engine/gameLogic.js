export const DIRECTIONS = {
  up: [-1, 0],
  right: [0, 1],
  down: [1, 0],
  left: [0, -1],
}

function occupancyFor(board) {
  const occupied = new Map()
  board.forEach((arrow, index) => {
    if (arrow) (arrow.cells || [index]).forEach((cell) => occupied.set(cell, index))
  })
  return occupied
}

function findExit(board, size, index, occupied) {
  const arrow = board[index]
  if (!arrow || !Object.hasOwn(DIRECTIONS, arrow.direction)) return { clear: false, steps: 0 }
  const [dr, dc] = DIRECTIONS[arrow.direction]
  let row = Math.floor(index / size) + dr
  let col = index % size + dc
  let steps = 0
  while (row >= 0 && row < size && col >= 0 && col < size) {
    const owner = occupied.get(row * size + col)
    if (owner !== undefined && owner !== index) return { clear: false, steps }
    steps++
    row += dr
    col += dc
  }
  return { clear: true, steps }
}

export function exitPath(board, size, index) {
  return findExit(board, size, index, occupancyFor(board))
}

export function canEscape(board, size, index) {
  return exitPath(board, size, index).clear
}

export function availableMoves(board, size) {
  const occupied = occupancyFor(board)
  return board.flatMap((arrow, index) => arrow && findExit(board, size, index, occupied).clear ? [index] : [])
}

export function removeArrow(board, index) {
  const next = board.slice()
  next[index] = null
  return next
}

export function undoMove(board, move) {
  if (!move || board[move.index]) return board
  const next = board.slice()
  next[move.index] = move.arrow
  return next
}
