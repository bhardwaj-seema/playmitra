import { cloneElement, useCallback, useEffect, useState } from 'react'
import { readStorage, writeStorage } from '../utils/storage'
import { FOCUS_LEVELS } from './focusCircleEngine'

const levels = {
  snake: { count: 5, goal: (level) => `Score ${level * 50} points` },
  '2048': { count: 6, goal: (level) => `Create a ${2 ** (level + 5)} tile` },
  'memory-match': { count: 7, goal: (level) => `Match ${level + 1} pairs` },
  'tic-tac-toe': { count: 5, goal: (level) => `Win ${level} ${level === 1 ? 'round' : 'rounds'} against the computer` },
  'reaction-test': { count: 5, goal: (level) => `React in ${450 - (level - 1) * 40} ms or less` },
  minesweeper: { count: 3, goal: (level) => `Clear the ${['easy', 'medium', 'hard'][level - 1]} field` },
  sudoku: { count: 3, goal: (level) => `Complete puzzle ${level}` },
  'brick-breaker': { count: 4, goal: (level) => `Clear ${level + 2} rows of bricks` },
  'word-search': { count: 5, goal: (level) => `Find ${level + 2} words` },
  'arrow-runner': { count: 5, goal: (level) => `Run ${40 + level * 20} distance` },
  'focus-circle': { count: FOCUS_LEVELS.length, goal: (level) => `Find ${FOCUS_LEVELS[level - 1].count} numbers in ${FOCUS_LEVELS[level - 1].seconds} seconds` },
}

export default function LevelStage({ gameId, children, restartSignal }) {
  const config = levels[gameId]
  const [mode, setMode] = useState('classic')
  const [level, setLevel] = useState(1)
  const [completed, setCompleted] = useState(false)
  const [round, setRound] = useState(0)
  const key = `levels_${gameId}`
  const [unlocked, setUnlocked] = useState(() => {
    const saved = readStorage(key, 1)
    return Number.isInteger(saved) && saved > 0 ? Math.min(saved, config?.count || 1) : 1
  })

  const complete = useCallback(() => {
    if (mode !== 'levels') return
    const next = Math.min(config.count, level + 1)
    const saved = readStorage(key, 1)
    const highest = Math.min(config.count, Math.max(Number.isInteger(saved) ? saved : 1, next))
    writeStorage(key, highest)
    setUnlocked(highest)
    setCompleted(true)
  }, [config, key, level, mode])

  useEffect(() => { setCompleted(false) }, [restartSignal])

  if (!config) return cloneElement(children, { key: `${gameId}-${restartSignal}` })

  const reset = () => { setCompleted(false); setRound((value) => value + 1) }
  const switchMode = (next) => { setMode(next); setCompleted(false); setRound((value) => value + 1) }
  const chooseLevel = (next) => { setLevel(next); setCompleted(false); setRound((value) => value + 1) }
  return (
    <div className="level-stage">
      <div className="level-switch" aria-label="Game mode">
        <button type="button" className={mode === 'classic' ? 'active' : ''} aria-pressed={mode === 'classic'} onClick={() => switchMode('classic')}>Classic</button>
        <button type="button" className={mode === 'levels' ? 'active' : ''} aria-pressed={mode === 'levels'} onClick={() => switchMode('levels')}>Levels</button>
      </div>
      {mode === 'levels' && <div className="level-heading">
        <div><strong>Level {level} / {config.count}</strong><span>{config.goal(level)}</span></div>
        <label>Level <select value={level} onChange={(event) => chooseLevel(Number(event.target.value))}>{Array.from({ length: unlocked }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select></label>
      </div>}
      <div className="level-game">
        {cloneElement(children, { key: `${gameId}-${mode}-${level}-${round}-${restartSignal}`, level: mode === 'levels' ? level : 0, onLevelComplete: complete })}
        {completed && <div className="level-complete" role="status"><div><span>✦</span><h2>Level complete!</h2><p>{config.goal(level)}</p><button type="button" onClick={() => level < config.count ? chooseLevel(level + 1) : reset()}>{level < config.count ? 'Next level' : 'Play again'}</button></div></div>}
      </div>
    </div>
  )
}
