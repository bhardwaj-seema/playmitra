import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceSnake, createSnake, queueTurn } from './snakeEngine.js'

test('turns are buffered in order without allowing a reversal', () => {
  const right = [1, 0], up = [0, -1], left = [-1, 0]
  const first = queueTurn([], right, up)
  assert.deepEqual(queueTurn(first, right, [0, 1]), first)
  const second = queueTurn(first, right, left)
  assert.deepEqual(second, [up, left])
  assert.deepEqual(queueTurn(second, right, [0, 1]), second)
})

test('moving into the tail cell is legal when the tail moves away', () => {
  const state = { snake: [[1, 1], [1, 2], [0, 2], [0, 1]], food: [3, 3], direction: [0, -1], score: 0, status: 'playing' }
  const next = advanceSnake(state, [-1, 0], 4)
  assert.equal(next.status, 'playing')
  assert.deepEqual(next.snake[0], [0, 1])
})

test('eating grows once and chooses an unoccupied cell', () => {
  const state = { ...createSnake(), food: [9, 8] }
  const next = advanceSnake(state, [1, 0], 16, () => 0)
  assert.equal(next.score, 10)
  assert.equal(next.snake.length, state.snake.length + 1)
  assert.ok(next.snake.every(([x, y]) => x !== next.food[0] || y !== next.food[1]))
  assert.equal(state.score, 0)
})

test('wall collision ends the run and filling the board wins', () => {
  const state = { ...createSnake(), snake: [[15, 8], [14, 8], [13, 8]] }
  assert.equal(advanceSnake(state, [1, 0]).status, 'over')
  const almostFull = { snake: [[0, 0], [0, 1], [1, 1]], food: [1, 0], direction: [1, 0], score: 0, status: 'playing' }
  const won = advanceSnake(almostFull, [1, 0], 2)
  assert.equal(won.status, 'won')
  assert.equal(won.food, null)
})
