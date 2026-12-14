import { useEffect, useReducer } from 'react'
import { availableMoves, canEscape, removeArrow, undoMove } from './engine/gameLogic.js'
import { dailySeed, difficultyForLevel, generatePuzzle } from './engine/puzzleGenerator.js'
import { calculateScore } from './engine/scoring.js'

export const EXIT_DURATION_MS = 650
export const BLOCKED_DURATION_MS = 480

function createRound(mode, selectedLevel) {
  const level = mode === 'daily' ? 10 : selectedLevel
  const config = difficultyForLevel(level)
  const seed = mode === 'daily' ? dailySeed() : `${mode}-level-${level}`
  const original = generatePuzzle(seed, config)
  return {
    mode, level, config, seed, original, board: original.slice(),
    phase: 'ready', elapsed: 0, moves: 0, hints: 0, history: [],
    animation: null, hinted: null, finalScore: null,
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'NEW':
      return createRound(action.mode, action.level)
    case 'START':
      return state.phase === 'ready' ? { ...state, phase: 'playing' } : state
    case 'PAUSE':
      return state.phase === 'playing' && !state.animation ? { ...state, phase: 'paused', hinted: null } : state
    case 'RESUME':
      return state.phase === 'paused' ? { ...state, phase: 'playing' } : state
    case 'RESTART':
      return { ...state, board: state.original.slice(), phase: 'ready', elapsed: 0, moves: 0, hints: 0, history: [], animation: null, hinted: null, finalScore: null }
    case 'TICK': {
      if (state.phase !== 'playing') return state
      const elapsed = state.elapsed + action.delta
      if (state.mode === 'timed' && elapsed >= state.config.timeLimit) {
        return { ...state, elapsed: state.config.timeLimit, phase: 'expired', animation: null }
      }
      return { ...state, elapsed }
    }
    case 'SELECT':
      if (state.phase !== 'playing' || state.animation || !state.board[action.index]) return state
      return {
        ...state, moves: state.moves + 1, hinted: null,
        animation: { index: action.index, kind: canEscape(state.board, state.config.size, action.index) ? 'exit' : 'blocked' },
      }
    case 'ANIMATION_END': {
      if (state.phase !== 'playing' || !state.animation) return state
      if (state.animation.kind === 'blocked') return { ...state, animation: null }
      const index = state.animation.index
      const board = removeArrow(state.board, index)
      const history = [...state.history, { index, arrow: state.board[index] }]
      if (board.some(Boolean)) return { ...state, board, history, animation: null }
      const finalScore = calculateScore({ level: state.level, moves: state.moves, seconds: state.elapsed, hints: state.hints, arrows: state.config.count })
      return { ...state, board, history, animation: null, phase: 'completed', finalScore }
    }
    case 'HINT': {
      if (state.phase !== 'playing' || state.animation) return state
      const [hinted] = availableMoves(state.board, state.config.size)
      return hinted === undefined ? state : { ...state, hinted, hints: state.hints + 1 }
    }
    case 'UNDO': {
      if (state.phase !== 'playing' || state.animation || !state.history.length) return state
      return { ...state, board: undoMove(state.board, state.history[state.history.length - 1]), history: state.history.slice(0, -1), hinted: null }
    }
    default:
      return state
  }
}

export default function useArrowGame() {
  const [state, dispatch] = useReducer(reducer, null, () => createRound('classic', 1))

  useEffect(() => {
    if (state.phase !== 'playing') return
    let last = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      dispatch({ type: 'TICK', delta: (now - last) / 1000 })
      last = now
    }, 100)
    return () => clearInterval(timer)
  }, [state.phase])

  useEffect(() => {
    if (state.phase !== 'playing' || !state.animation) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reducedMotion ? 0 : state.animation.kind === 'exit' ? EXIT_DURATION_MS : BLOCKED_DURATION_MS
    const timer = setTimeout(() => dispatch({ type: 'ANIMATION_END' }), duration)
    return () => clearTimeout(timer)
  }, [state.phase, state.animation])

  return [state, dispatch]
}
