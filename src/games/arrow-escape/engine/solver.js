import { availableMoves, DIRECTIONS, removeArrow } from './gameLogic.js'

export function solvePuzzle(board, size) {
  if (!Number.isInteger(size) || size < 1 || board.length !== size * size ||
      board.some((arrow) => arrow !== null && (!arrow || !Object.hasOwn(DIRECTIONS, arrow.direction)))) return null
  const occupied = new Set()
  for (let index = 0; index < board.length; index++) {
    const arrow = board[index]
    if (!arrow) continue
    const cells = arrow.cells || [index]
    if (!Array.isArray(cells) || !cells.length || cells[0] !== index) return null
    const [dr, dc] = DIRECTIONS[arrow.direction]
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i]
      if (!Number.isInteger(cell) || cell < 0 || cell >= board.length || occupied.has(cell)) return null
      occupied.add(cell)
      const row = Math.floor(cell / size), col = cell % size
      const headRow = Math.floor(index / size), headCol = index % size
      if (i > 0) {
        const prev = cells[i - 1]
        if (Math.abs(row - Math.floor(prev / size)) + Math.abs(col - prev % size) !== 1) return null
        if (i === 1 && (row !== headRow - dr || col !== headCol - dc)) return null
        if (dr ? col === headCol && (row - headRow) * dr > 0 : row === headRow && (col - headCol) * dc > 0) return null
      }
    }
  }
  let current = board.slice()
  const solution = []
  while (current.some(Boolean)) {
    const [move] = availableMoves(current, size)
    if (move === undefined) return null
    solution.push(move)
    current = removeArrow(current, move)
  }
  return solution
}
