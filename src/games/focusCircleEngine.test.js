import test from 'node:test'
import assert from 'node:assert/strict'
import { createFocusRound, FOCUS_LEVELS, NUMBER_COUNT, ROUND_TIME_MS, selectFocusNumber, updateFocusTime } from './focusCircleEngine.js'

test('a round shuffles each number exactly once and starts a 30-second timer', () => {
  const round = createFocusRound(100, undefined, () => 0)
  assert.deepEqual([...round.numbers].sort((a, b) => a - b), Array.from({ length: NUMBER_COUNT }, (_, index) => index + 1))
  assert.notDeepEqual(round.numbers, Array.from({ length: NUMBER_COUNT }, (_, index) => index + 1))
  assert.equal(round.deadline, 100 + ROUND_TIME_MS)
})

test('each level uses its configured number count and time limit', () => {
  for (const config of FOCUS_LEVELS) {
    let round = createFocusRound(100, config)
    assert.equal(round.numbers.length, config.count)
    assert.equal(round.deadline, 100 + config.seconds * 1000)
    for (let number = 1; number <= config.count; number++) round = selectFocusNumber(round, number, 101)
    assert.equal(round.phase, 'won')
    assert.equal(round.next, config.count + 1)
  }
})

test('only the next number advances the round and selecting all numbers wins', () => {
  let round = createFocusRound(0)
  round = selectFocusNumber(round, 2, 100)
  assert.equal(round.next, 1)
  assert.equal(round.mistake, true)
  for (let number = 1; number <= NUMBER_COUNT; number++) round = selectFocusNumber(round, number, 1000)
  assert.equal(round.phase, 'won')
  assert.equal(round.next, NUMBER_COUNT + 1)
  assert.equal(round.mistake, false)
})

test('the deadline stops play even before the next timer update', () => {
  const round = createFocusRound(100)
  assert.equal(updateFocusTime(round, 100 + ROUND_TIME_MS - 1).phase, 'playing')
  const expired = selectFocusNumber(round, 1, 100 + ROUND_TIME_MS)
  assert.equal(expired.phase, 'lost')
  assert.equal(expired.remaining, 0)
  assert.equal(expired.next, 1)
  assert.equal(selectFocusNumber(expired, 1, 101).next, 1)
})
