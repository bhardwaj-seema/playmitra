export const SNAKE_SIZE = 16

export function createSnake() {
  return { snake: [[8, 8], [7, 8], [6, 8]], food: [12, 5], direction: [1, 0], score: 0, status: 'playing' }
}

export function queueTurn(queue, direction, next) {
  const previous = queue.length ? queue[queue.length - 1] : direction
  if ((previous[0] === next[0] && previous[1] === next[1]) ||
      (previous[0] === -next[0] && previous[1] === -next[1]) || queue.length >= 2) return queue
  return [...queue, next]
}

export function advanceSnake(state, direction, size = SNAKE_SIZE, random = Math.random) {
  const [x, y] = [state.snake[0][0] + direction[0], state.snake[0][1] + direction[1]]
  const growing = state.food && x === state.food[0] && y === state.food[1]
  const occupied = growing ? state.snake : state.snake.slice(0, -1)
  if (x < 0 || y < 0 || x >= size || y >= size || occupied.some(([sx, sy]) => sx === x && sy === y)) {
    return { ...state, direction, status: 'over' }
  }
  const snake = [[x, y], ...state.snake]
  if (!growing) {
    snake.pop()
    return { ...state, snake, direction }
  }
  const free = []
  for (let row = 0; row < size; row++) for (let col = 0; col < size; col++) {
    if (!snake.some(([sx, sy]) => sx === col && sy === row)) free.push([col, row])
  }
  return {
    ...state, snake, direction, score: state.score + 10,
    food: free.length ? free[Math.floor(random() * free.length)] : null,
    status: free.length ? 'playing' : 'won',
  }
}
