import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Lightbulb, Minus, Pause, Play, Plus, RotateCcw, Undo2, Volume2, VolumeX } from 'lucide-react'
import { canEscape, DIRECTIONS, exitPath } from './engine/gameLogic.js'
import { calculateScore } from './engine/scoring.js'
import { loadProgress, recordCompletion, saveProgress } from './storage.js'
import useArrowGame, { BLOCKED_DURATION_MS, EXIT_DURATION_MS } from './useArrowGame.js'
import useBoardView from './useBoardView.js'
import './arrowEscape.css'

const formatTime = (seconds) => {
  const whole = Math.max(0, Math.floor(seconds))
  return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`
}

function BoardArrow({ arrow, index, size, path, animation, hinted, busy, onSelect, onFocus, suppressClick }) {
  const lineAnimation = useRef(null)
  const headAnimation = useRef(null)
  useLayoutEffect(() => {
    if (animation) {
      lineAnimation.current.beginElement()
      headAnimation.current.beginElement()
    }
  }, [animation])
  const [dr, dc] = DIRECTIONS[arrow.direction]
  const points = [...arrow.cells].reverse().map((cell) => [((cell % size) + 0.5) * 40, (Math.floor(cell / size) + 0.5) * 40])
  const [tailX, tailY] = points[0]
  const [nextX, nextY] = points[1]
  const [headX, headY] = points[points.length - 1]
  const [x, y] = [headX + dc * 12, headY + dr * 12]
  const hitLine = points.map(([px, py], i) => `${i ? 'L' : 'M'}${px} ${py}`).join('')
  const line = `M${tailX + (tailX - nextX) * 0.3} ${tailY + (tailY - nextY) * 0.3}` +
    points.map(([px, py]) => `L${px} ${py}`).join('') + `L${x} ${y}`
  const length = (points.length - 1) * 40 + 24
  const travel = animation === 'blocked' ? path.steps * 40 + 12 : (path.steps + 1) * 40 + length
  const active = Boolean(animation)
  const duration = `${animation === 'blocked' ? BLOCKED_DURATION_MS : EXIT_DURATION_MS}ms`
  const values = animation === 'blocked' ? `0;${-travel};0` : `0;${-travel}`
  const transforms = animation === 'blocked' ? `0 0;${dc * travel} ${dr * travel};0 0` : `0 0;${dc * travel} ${dr * travel}`
  const end = active ? `L${x + dc * travel} ${y + dr * travel}` : ''
  const label = `Row ${Math.floor(index / size) + 1}, column ${index % size + 1}, arrow ${arrow.direction}, ${path.clear ? 'clear' : 'blocked'}`
  return <g className={`escape-path tone-${index % 4} ${path.clear ? 'is-clear' : 'is-blocked'} ${hinted ? 'is-hinted' : ''} ${animation}`}
    role="button" aria-label={label} aria-disabled={busy} tabIndex={busy ? -1 : 0}
    onFocus={(event) => { if (event.currentTarget.matches(':focus-visible')) onFocus() }} onClick={(event) => { if (!event.detail || !suppressClick()) onSelect() }} onKeyDown={(event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect() }
    }}>
    <path className="escape-path-hit" d={hitLine}/>
    <path className="escape-path-line" d={line + end} strokeDasharray={active ? `${length} ${length + travel + 80}` : undefined}>
      {active && <animate ref={lineAnimation} begin="indefinite" attributeName="stroke-dashoffset" values={values} keyTimes={animation === 'blocked' ? '0;0.5;1' : '0;1'} calcMode="spline" keySplines={animation === 'blocked' ? '.25 .1 .4 1;.4 0 .4 1' : '.25 .1 .25 1'} dur={duration} fill="freeze"/>}
    </path>
    <path className="escape-path-head" d={`M${x - dc * 11 - dr * 8} ${y - dr * 11 + dc * 8}L${x} ${y}L${x - dc * 11 + dr * 8} ${y - dr * 11 - dc * 8}`}>
      {active && <animateTransform ref={headAnimation} begin="indefinite" attributeName="transform" type="translate" values={transforms} keyTimes={animation === 'blocked' ? '0;0.5;1' : '0;1'} calcMode="spline" keySplines={animation === 'blocked' ? '.25 .1 .4 1;.4 0 .4 1' : '.25 .1 .25 1'} dur={duration} fill="freeze"/>}
    </path>
  </g>
}

export default function ArrowEscape() {
  const [game, dispatch] = useArrowGame()
  const [progress, setProgress] = useState(loadProgress)
  const recorded = useRef(false)
  const audio = useRef(null)
  const remaining = game.board.filter(Boolean).length
  const currentScore = game.finalScore ?? calculateScore({ level: game.level, moves: game.moves, seconds: game.elapsed, hints: game.hints, arrows: game.config.count })
  const recordKey = `${game.mode}-${game.mode === 'daily' ? game.seed : game.level}`
  const best = Number(progress.bestScores[recordKey]) || 0
  const bestTime = Number(progress.bestTimes[recordKey])
  const busy = game.phase !== 'playing' || Boolean(game.animation)
  const boardView = useBoardView(game.config.size, game.seed, game.phase === 'playing')
  const visibleSize = game.config.size * 40 / boardView.view.scale

  useEffect(() => {
    if (game.phase !== 'completed') {
      recorded.current = false
      return
    }
    if (recorded.current) return
    recorded.current = true
    const updated = recordCompletion(loadProgress(), { mode: game.mode, level: game.level, seed: game.seed, score: game.finalScore, seconds: game.elapsed })
    saveProgress(updated)
    setProgress(updated)
  }, [game.phase, game.mode, game.level, game.seed, game.finalScore, game.elapsed])

  useEffect(() => () => {
    if (audio.current) audio.current.close().catch((error) => console.warn('Unable to close game audio:', error))
  }, [])

  function playSound(blocked) {
    if (!progress.sound) return
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return
    if (!audio.current) audio.current = new AudioContext()
    const context = audio.current
    if (context.state === 'suspended') context.resume().catch((error) => console.warn('Unable to resume game audio:', error))
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(blocked ? 200 : 550, context.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(blocked ? 150 : 800, context.currentTime + 0.1)
    gain.gain.setValueAtTime(0.06, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.12)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.12)
  }

  const toggleSound = () => {
    const updated = { ...progress, sound: !progress.sound }
    setProgress(updated)
    saveProgress(updated)
  }

  const selectArrow = (index) => {
    if (busy) return
    playSound(!canEscape(game.board, game.config.size, index))
    dispatch({ type: 'SELECT', index })
  }

  const selectMode = (mode) => dispatch({ type: 'NEW', mode, level: game.mode === 'daily' ? 1 : game.level })
  const time = game.mode === 'timed' ? Math.ceil(game.config.timeLimit - game.elapsed) : game.elapsed

  return (
    <div className="escape">
      <div className="escape-top">
        <Link to="/games/" className="escape-back"><ArrowLeft size={16}/> All games</Link>
        <div className="escape-brand"><span>↗</span><div><strong>ARROW ESCAPE</strong><small>THE CLEAR PATH PUZZLE</small></div></div>
        <button className="escape-icon-button" type="button" onClick={toggleSound} aria-label={progress.sound ? 'Mute sound' : 'Enable sound'} aria-pressed={progress.sound}>{progress.sound ? <Volume2 size={19}/> : <VolumeX size={19}/>}</button>
      </div>

      <div className="escape-tabs" aria-label="Game mode">
        {[['classic', 'Classic'], ['timed', 'Timed'], ['daily', 'Daily challenge']].map(([value, label]) => (
          <button key={value} type="button" className={game.mode === value ? 'active' : ''} aria-pressed={game.mode === value} onClick={() => selectMode(value)}>{label}</button>
        ))}
      </div>

      <div className="escape-levelbar">
        <div><span className="escape-kicker">{game.mode === 'daily' ? 'DAILY CHALLENGE · UTC' : `${game.mode.toUpperCase()} MODE`}</span><h2>{game.mode === 'daily' ? game.seed.slice(6) : `Level ${game.level}`} <span>{game.config.name} · {game.config.shape}</span></h2></div>
        {game.mode !== 'daily' && <label className="escape-level-select">Level <select value={game.level} onChange={(event) => dispatch({ type: 'NEW', mode: game.mode, level: Number(event.target.value) })}>{Array.from({ length: progress.unlocked }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select></label>}
        {game.mode === 'daily' && progress.daily[game.seed] && <span className="escape-completed-tag">Completed today ✓</span>}
      </div>

      <div className="escape-stats">
        <div><span>Score</span><strong>{currentScore}</strong></div>
        <div><span>{game.mode === 'timed' ? 'Time left' : 'Time'}</span><strong>{formatTime(time)}</strong></div>
        <div><span>Remaining</span><strong>{remaining}<small> / {game.config.count}</small></strong></div>
        <div><span>Best score</span><strong>{best || '—'}</strong></div>
      </div>

      <div className="escape-board-frame">
        <div className="escape-board" ref={boardView.boardRef} {...boardView.pointerHandlers}>
          <svg className="escape-board-svg" viewBox={`${boardView.view.x} ${boardView.view.y} ${visibleSize} ${visibleSize}`} aria-label="Arrow puzzle board">
          {game.board.map((arrow, index) => {
            if (!arrow) return null
            const animation = game.animation?.index === index ? game.animation.kind : ''
            return <BoardArrow key={index} arrow={arrow} index={index} size={game.config.size} path={exitPath(game.board, game.config.size, index)} animation={animation} hinted={game.hinted === index} busy={busy} onSelect={() => selectArrow(index)} onFocus={() => boardView.reveal(index)} suppressClick={boardView.suppressClick}/>
          })}
          </svg>
        </div>
        {game.phase !== 'playing' && <div className="escape-overlay" role="status">
          {game.phase === 'completed' && <div className="escape-confetti" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>}
          <div className="escape-overlay-card">
            <span className="escape-overlay-icon">{game.phase === 'completed' ? '✦' : game.phase === 'expired' ? '◷' : '↗'}</span>
            <span className="escape-kicker">{game.phase === 'completed' ? 'PUZZLE CLEARED' : game.phase === 'paused' ? 'TAKE YOUR TIME' : game.phase === 'expired' ? 'TIME IS UP' : 'READY TO THINK?'}</span>
            <h3>{game.phase === 'completed' ? 'Level complete!' : game.phase === 'paused' ? 'Game paused' : game.phase === 'expired' ? 'Try again!' : 'Find the way out'}</h3>
            <p>{game.phase === 'completed' ? `${game.finalScore} points · ${game.moves} moves · ${formatTime(game.elapsed)}` : game.phase === 'expired' ? 'Restart the level and give it another go.' : game.phase === 'paused' ? 'Your puzzle is waiting for you.' : 'Clear every arrow. Its path must be empty to escape.'}</p>
            {game.phase === 'ready' && <button type="button" onClick={() => dispatch({ type: 'START' })}>Start game <Play size={15} fill="currentColor"/></button>}
            {game.phase === 'paused' && <button type="button" onClick={() => dispatch({ type: 'RESUME' })}>Resume <Play size={15} fill="currentColor"/></button>}
            {game.phase === 'expired' && <button type="button" onClick={() => dispatch({ type: 'RESTART' })}>Restart level <RotateCcw size={15}/></button>}
            {game.phase === 'completed' && game.mode === 'classic' && game.level < 50 && <button type="button" onClick={() => dispatch({ type: 'NEW', mode: 'classic', level: game.level + 1 })}>Next level →</button>}
            {game.phase === 'completed' && (game.mode !== 'classic' || game.level === 50) && <button type="button" onClick={() => dispatch({ type: 'RESTART' })}>Play again <RotateCcw size={15}/></button>}
          </div>
        </div>}
      </div>

      <div className="escape-zoom" role="group" aria-label="Board zoom">
        <button type="button" aria-label="Zoom out" disabled={boardView.view.scale <= 1} onClick={() => boardView.zoom(1 / 1.25)}><Minus size={16}/></button>
        <button type="button" className="escape-zoom-reset" aria-label="Reset board zoom" onClick={boardView.reset}>{Math.round(boardView.view.scale * 100)}%</button>
        <button type="button" aria-label="Zoom in" disabled={boardView.view.scale >= 3} onClick={() => boardView.zoom(1.25)}><Plus size={16}/></button>
        <span>Drag to move · Pinch or scroll to zoom</span>
      </div>
      <div className="escape-legend"><span><i/> Clear path</span><span><i/> Blocked path</span><span>Moves: {game.moves} · Hints: {game.hints}</span>{Number.isFinite(bestTime) && bestTime > 0 && <span>Best time: {formatTime(bestTime)}</span>}</div>
      <div className="escape-controls">
        <button type="button" onClick={() => dispatch({ type: 'HINT' })} disabled={busy}><Lightbulb size={18}/><span>Hint <small>−150 pts</small></span></button>
        <button type="button" onClick={() => dispatch({ type: 'UNDO' })} disabled={busy || !game.history.length}><Undo2 size={18}/><span>Undo</span></button>
        <button type="button" onClick={() => dispatch({ type: 'RESTART' })}><RotateCcw size={18}/><span>Restart</span></button>
        <button type="button" onClick={() => dispatch({ type: game.phase === 'paused' ? 'RESUME' : 'PAUSE' })} disabled={game.phase !== 'paused' && busy}>{game.phase === 'paused' ? <Play size={18}/> : <Pause size={18}/>}<span>{game.phase === 'paused' ? 'Resume' : 'Pause'}</span></button>
      </div>
      <p className="escape-tip">Choose an arrow with a clear path to the edge. Hints cost 150 points; finishing without hints earns a 300-point bonus.</p>
    </div>
  )
}
