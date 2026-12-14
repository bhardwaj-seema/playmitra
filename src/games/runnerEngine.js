export const INITIAL_OBSTACLE = 840
export const RUNNER_X = 125
export const JUMP_DURATION = 0.75
export const JUMP_HEIGHT = 105
const JUMP_BUFFER = 0.14
const OBSTACLE_SPEED = 235

export function createRun() {
  return { obstacle: INITIAL_OBSTACLE, time: 0, jumpAt: null, queuedJump: false, score: 0 }
}

export function requestJump(state) {
  if (state.jumpAt === null) {
    state.jumpAt = state.time
  } else if (state.time - state.jumpAt >= JUMP_DURATION - JUMP_BUFFER) {
    state.queuedJump = true
  }
}

export function advanceRun(state, delta) {
  state.time += delta
  state.obstacle -= delta * OBSTACLE_SPEED
  if (state.obstacle < -65) state.obstacle = INITIAL_OBSTACLE

  if (state.jumpAt !== null && state.time - state.jumpAt >= JUMP_DURATION) {
    state.jumpAt = state.queuedJump ? state.jumpAt + JUMP_DURATION : null
    state.queuedJump = false
  }
  const height = state.jumpAt === null ? 0
    : Math.sin((state.time - state.jumpAt) / JUMP_DURATION * Math.PI) * JUMP_HEIGHT
  state.score = Math.floor(state.time * 10)
  const collided = state.obstacle < RUNNER_X + 25 && state.obstacle + 35 > RUNNER_X - 20 && height < 42
  return { height, collided }
}
