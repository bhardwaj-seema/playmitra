import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceRun, createRun, JUMP_DURATION, requestJump, RUNNER_X } from './runnerEngine.js'

test('a jump clears an obstacle and returns to the ground', () => {
  const state = createRun()
  state.obstacle = RUNNER_X + 100
  requestJump(state)
  const airborne = advanceRun(state, JUMP_DURATION / 2)
  assert.ok(airborne.height > 100)
  assert.equal(airborne.collided, false)
  assert.equal(advanceRun(state, JUMP_DURATION / 2).height, 0)
})

test('collisions are detected on the ground', () => {
  const state = createRun()
  state.obstacle = RUNNER_X
  assert.equal(advanceRun(state, 0).collided, true)
})

test('a late jump press is buffered until landing', () => {
  const state = createRun()
  requestJump(state)
  advanceRun(state, JUMP_DURATION - 0.08)
  requestJump(state)
  const nextJump = advanceRun(state, 0.1)
  assert.ok(nextJump.height > 0)
  assert.equal(state.queuedJump, false)
  assert.equal(state.jumpAt, JUMP_DURATION)
})

test('an early airborne press does not trigger an unintended second jump', () => {
  const state = createRun()
  requestJump(state)
  advanceRun(state, 0.2)
  requestJump(state)
  assert.equal(advanceRun(state, JUMP_DURATION).height, 0)
})
