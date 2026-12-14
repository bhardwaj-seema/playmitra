import test from 'node:test'
import assert from 'node:assert/strict'
import { availableMoves, canEscape, removeArrow, undoMove } from './gameLogic.js'
import { difficultyForLevel, generatePuzzle, dailySeed, shapeCells } from './puzzleGenerator.js'
import { solvePuzzle } from './solver.js'
import { calculateScore } from './scoring.js'
import { loadProgress, recordCompletion, saveProgress } from '../storage.js'

test('arrows can exit only when their entire path is clear', () => {
  const board = Array(16).fill(null)
  board[4] = { direction: 'right' }
  board[7] = { direction: 'down' }
  assert.equal(canEscape(board, 4, 4), false)
  assert.equal(canEscape(board, 4, 7), true)
  const next = removeArrow(board, 7)
  assert.equal(canEscape(next, 4, 4), true)
  assert.deepEqual(undoMove(next, { index: 7, arrow: board[7] }), board)
})

test('a different arrow body blocks the exit path and undo restores it', () => {
  const board = Array(25).fill(null)
  board[11] = { direction: 'right', cells: [11, 10] }
  board[8] = { direction: 'up', cells: [8, 13, 12] }
  assert.equal(canEscape(board, 5, 11), false)
  const next = removeArrow(board, 8)
  assert.equal(canEscape(next, 5, 11), true)
  assert.deepEqual(undoMove(next, { index: 8, arrow: board[8] }), board)
})

test('solver rejects blocked cycles and invalid directions', () => {
  assert.equal(solvePuzzle([{ direction: 'right' }, { direction: 'left' }, null, null], 2), null)
  assert.equal(solvePuzzle([{ direction: 'toString' }, null, null, null], 2), null)
  assert.equal(solvePuzzle([{ direction: 'right', cells: [0, 3] }, null, null, null], 2), null)
  assert.equal(solvePuzzle([{ direction: 'left', cells: [0, 1] }, { direction: 'down', cells: [1, 3] }, null, null], 2), null)
})

test('generated levels are dense, challenging, deterministic and remain solvable after any clear move', () => {
  for (const level of [1, 2, 3, 4, 10, 20, 30, 40, 50]) {
    const config = difficultyForLevel(level)
    for (let seed = 0; seed < 30; seed++) {
      const board = generatePuzzle(`test-${seed}`, config)
      assert.deepEqual(generatePuzzle(`test-${seed}`, config), board)
      assert.equal(board.filter(Boolean).length, config.count)
      assert.ok(board.filter(Boolean).every((arrow) => arrow.cells.length >= 2))
      const arrows = board.filter(Boolean)
      const allowed = shapeCells(config.size, config.shape)
      const turns = arrows.map(({ cells }) => cells.slice(2).filter((cell, i) =>
        (Math.floor(cells[i] / config.size) !== Math.floor(cells[i + 1] / config.size)) !==
        (Math.floor(cells[i + 1] / config.size) !== Math.floor(cell / config.size))).length)
      assert.ok(arrows.every((arrow) => arrow.cells.every((cell) => allowed.has(cell))))
      assert.ok(arrows.reduce((sum, arrow) => sum + arrow.cells.length, 0) >= Math.ceil(allowed.size * config.targetCoverage))
      assert.ok(turns.filter((count) => count > 0).length >= config.minBent)
      assert.ok(turns.filter((count) => count > 1).length >= config.minTwiceBent)
      assert.ok(config.count - availableMoves(board, config.size).length >= config.minBlocked)
      assert.equal(solvePuzzle(board, config.size).length, config.count)
      for (const index of availableMoves(board, config.size)) assert.ok(solvePuzzle(removeArrow(board, index), config.size))
    }
  }
})

test('successive levels use distinct silhouettes', () => {
  const configs = [1, 2, 3, 4].map(difficultyForLevel)
  assert.equal(new Set(configs.map((config) => config.shape)).size, 4)
  assert.equal(new Set(configs.map((config) => [...shapeCells(config.size, config.shape)].join(','))).size, 4)
})

test('later levels increase arrow count, coverage, and required complexity', () => {
  const first = difficultyForLevel(1)
  const last = difficultyForLevel(50)
  assert.ok(last.count > first.count)
  assert.ok(last.targetCoverage > first.targetCoverage)
  assert.ok(last.minBlocked > first.minBlocked)
  assert.ok(last.minTwiceBent > first.minTwiceBent)
})

test('daily seed uses UTC date and scoring penalizes hints and extra moves', () => {
  assert.equal(dailySeed(new Date('2026-12-14T23:59:59Z')), dailySeed(new Date('2026-12-14T00:00:00Z')))
  assert.notEqual(dailySeed(new Date('2026-12-14T23:59:59Z')), dailySeed(new Date('2026-12-15T00:00:00Z')))
  const args = { level: 1, moves: 10, seconds: 5, hints: 0, arrows: 10 }
  assert.ok(calculateScore(args) > calculateScore({ ...args, moves: 11 }))
  assert.ok(calculateScore(args) > calculateScore({ ...args, hints: 1 }))
})

test('progress handles corrupt data, saves records, and unlocks classic levels only', () => {
  const values = new Map()
  globalThis.localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  values.set('playmitra_arrow_escape_progress', '{broken')
  const progress = loadProgress()
  assert.equal(progress.unlocked, 1)
  const completed = recordCompletion(progress, { mode: 'classic', level: 1, seed: 's', score: 1000, seconds: 12 })
  saveProgress(completed)
  assert.equal(loadProgress().unlocked, 2)
  assert.equal(loadProgress().bestTimes['classic-1'], 12)
  const daily = recordCompletion(loadProgress(), { mode: 'daily', level: 10, seed: 'daily-2026-12-14', score: 500, seconds: 30 })
  assert.equal(daily.unlocked, 2)
  assert.equal(daily.daily['daily-2026-12-14'], true)
  delete globalThis.localStorage
})
