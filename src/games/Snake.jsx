import { useCallback, useEffect, useRef, useState } from 'react'
import { getBest, saveBest } from '../utils/storage'
import { advanceSnake, createSnake, queueTurn } from './snakeEngine'

const DIRECTIONS = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] }

export default function Snake({ level = 0, onLevelComplete }) {
  const [game, setGame] = useState(createSnake)
  const [phase, setPhase] = useState('ready')
  const [best, setBest] = useState(() => getBest('snake'))
  const gameRef = useRef(game)
  const turns = useRef([])
  const shellRef = useRef(null)
  const swipe = useRef(null)
  const speed = Math.max(65, 150 - game.score * 1.5)

  const turn = useCallback((direction) => {
    if (phase !== 'running' && phase !== 'ready') return
    turns.current = queueTurn(turns.current, gameRef.current.direction, direction)
    if (phase === 'ready') setPhase('running')
  }, [phase])

  const restart = () => {
    const next = createSnake()
    gameRef.current = next
    turns.current = []
    setGame(next)
    setPhase('running')
  }

  useEffect(() => {
    const key = (event) => {
      const target = event.target
      if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT|A)$/.test(target.tagName) ||
          (target.tagName === 'BUTTON' && !shellRef.current?.contains(target)))) return
      if (event.repeat) return
      if (['p', 'P', 'Escape'].includes(event.key) && (phase === 'running' || phase === 'paused')) {
        event.preventDefault()
        setPhase((current) => current === 'running' ? 'paused' : 'running')
        return
      }
      const direction = DIRECTIONS[event.key] || DIRECTIONS[event.key.toLowerCase()]
      if (direction && (phase === 'ready' || phase === 'running')) {
        event.preventDefault()
        turn(direction)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [phase, turn])

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) setPhase((current) => current === 'running' ? 'paused' : current)
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [])

  useEffect(() => {
    if (phase !== 'running') return
    const timer = setInterval(() => {
      const previous = gameRef.current
      const next = advanceSnake(previous, turns.current.shift() || previous.direction)
      gameRef.current = next
      setGame(next)
      if (next.score !== previous.score) setBest(saveBest('snake', next.score))
      if (next.status === 'over') setPhase('over')
      else if (level && next.score >= level * 50) {
        setPhase('complete')
        onLevelComplete()
      } else if (next.status === 'won') setPhase('won')
    }, speed)
    return () => clearInterval(timer)
  }, [phase, speed, level, onLevelComplete])

  const pointerStart = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    swipe.current = { x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const pointerEnd = (event) => {
    if (!swipe.current) return
    const dx = event.clientX - swipe.current.x, dy = event.clientY - swipe.current.y
    swipe.current = null
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return
    turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)])
  }
  const directionButton = (label, glyph, direction, className) => <button
    type="button" className={className} aria-label={`Move ${label}`} disabled={!['ready', 'running'].includes(phase)}
    onPointerDown={(event) => { if (event.button === 0) turn(direction) }}
    onClick={(event) => { if (event.detail === 0) turn(direction) }}>{glyph}</button>

  return <div className="snake-wrap" ref={shellRef}>
    <div className="memory-meta"><span>Score: {game.score}</span><span>Best: {best}</span></div>
    <div className="snake-board" style={{ '--snake-step': `${speed}ms` }} onPointerDown={pointerStart} onPointerUp={pointerEnd} onPointerCancel={() => { swipe.current = null }}>
      <div className="snake-field" role="img" aria-label={`Snake board, score ${game.score}`}>
        {game.food && <div className="snake-food" style={{ transform: `translate(${game.food[0] * 100}%,${game.food[1] * 100}%)` }}/>}
        {game.snake.map(([x, y], index) => <div key={index} className={`snake-segment ${index === 0 ? 'head' : ''} ${phase === 'running' ? 'moving' : ''}`} style={{ transform: `translate(${x * 100}%,${y * 100}%)` }}/>)}
      </div>
      {phase !== 'running' && phase !== 'complete' && <div className="snake-overlay">
        <strong>{phase === 'ready' ? 'Ready to play?' : phase === 'paused' ? 'Game paused' : phase === 'won' ? 'Board cleared!' : 'Game over'}</strong>
        <span>{phase === 'ready' ? 'Use arrows, WASD, or swipe to steer.' : phase === 'paused' ? 'Your game is waiting.' : `Score: ${game.score}`}</span>
        <button type="button" onPointerDown={(event) => event.stopPropagation()} onClick={phase === 'ready' || phase === 'paused' ? () => setPhase('running') : restart}>{phase === 'ready' ? 'Start game' : phase === 'paused' ? 'Resume' : 'Play again'}</button>
      </div>}
    </div>
    <div className="game-controls"><button type="button" disabled={phase !== 'running' && phase !== 'paused'} onClick={() => setPhase((current) => current === 'running' ? 'paused' : 'running')}>{phase === 'paused' ? 'Resume' : 'Pause'}</button></div>
    <div className="dpad" aria-label="Snake direction controls">
      {directionButton('up', '▲', [0, -1], 'up')}
      {directionButton('left', '◀', [-1, 0], 'left')}
      {directionButton('down', '▼', [0, 1], 'down')}
      {directionButton('right', '▶', [1, 0], 'right')}
    </div>
  </div>
}
