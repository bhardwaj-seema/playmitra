import { useCallback, useEffect, useRef, useState } from 'react'
import { getBest, saveBest } from '../utils/storage'
import { advanceRun, createRun, INITIAL_OBSTACLE, JUMP_HEIGHT, requestJump, RUNNER_X } from './runnerEngine'

export default function ArrowRunner({ level = 0, onLevelComplete }) {
  const [phase, setPhase] = useState('ready')
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(() => getBest('arrow-runner'))
  const playerRef = useRef(null)
  const shadowRef = useRef(null)
  const obstacleRef = useRef(null)
  const groundRef = useRef(null)
  const shellRef = useRef(null)
  const run = useRef(createRun())

  const start = () => {
    run.current = createRun()
    setScore(0)
    if (playerRef.current) playerRef.current.setAttribute('transform', `translate(${RUNNER_X} 0)`)
    if (obstacleRef.current) obstacleRef.current.setAttribute('transform', `translate(${INITIAL_OBSTACLE} 0)`)
    setPhase('running')
  }

  const jump = useCallback(() => {
    if (phase === 'running') requestJump(run.current)
  }, [phase])

  useEffect(() => {
    if (phase !== 'running' && phase !== 'paused') return
    const handleKey = (event) => {
      if (event.repeat) return
      const target = event.target
      if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT|A)$/.test(target.tagName) ||
          (target.tagName === 'BUTTON' && !shellRef.current?.contains(target)))) return
      if (['p', 'P', 'Escape'].includes(event.key)) {
        event.preventDefault()
        setPhase((current) => current === 'running' ? 'paused' : 'running')
        return
      }
      if (phase !== 'running' || !['ArrowUp', ' ', 'w', 'W'].includes(event.key)) return
      event.preventDefault()
      jump()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [phase, jump])

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) setPhase((current) => current === 'running' ? 'paused' : current)
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  useEffect(() => {
    if (phase !== 'running') return
    let frame
    let previous
    let displayedScore = run.current.score

    const tick = (timestamp) => {
      if (previous === undefined) previous = timestamp
      const delta = Math.min((timestamp - previous) / 1000, 0.05)
      previous = timestamp
      const state = run.current
      const { height, collided } = advanceRun(state, delta)

      playerRef.current?.setAttribute('transform', `translate(${RUNNER_X} ${-height})`)
      playerRef.current?.setAttribute('data-airborne', String(height > 0))
      shadowRef.current?.setAttribute('transform', `translate(${RUNNER_X} 260) scale(${1 - height / JUMP_HEIGHT * 0.4} 1)`)
      shadowRef.current?.setAttribute('opacity', String(0.5 - height / JUMP_HEIGHT * 0.25))
      obstacleRef.current?.setAttribute('transform', `translate(${state.obstacle} 0)`)
      groundRef.current?.setAttribute('stroke-dashoffset', String(state.time * -100))
      if (state.score !== displayedScore) {
        displayedScore = state.score
        setScore(state.score)
      }

      if (collided) {
        setBest(saveBest('arrow-runner', state.score))
        setPhase('over')
        return
      }
      if (level && state.score >= 40 + level * 20) {
        setBest(saveBest('arrow-runner', state.score))
        setPhase('complete')
        onLevelComplete()
        return
      }
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [phase, level, onLevelComplete])

  return (
    <div className="runner-shell" ref={shellRef}>
      <div className="runner-hud">
        <div><span>Distance</span><strong aria-live="off">{score}</strong></div>
        <div><span>Best</span><strong>{best}</strong></div>
        <span className="runner-hint">SPACE / ↑ TO JUMP · P TO PAUSE</span>
      </div>
      <div className="runner-scene" onPointerDown={(event) => { if (event.button === 0) jump() }}>
        <svg viewBox="0 0 800 320" role="img" aria-label="A runner jumps over obstacles in a neon landscape">
          <defs>
            <linearGradient id="runner-sky" x1="0" x2="1" y1="0" y2="1">
              <stop stopColor="#161d52"/><stop offset="1" stopColor="#602b88"/>
            </linearGradient>
            <linearGradient id="runner-hills" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#683d9a"/><stop offset="1" stopColor="#34255d"/>
            </linearGradient>
          </defs>
          <rect width="800" height="320" fill="url(#runner-sky)"/>
          <circle cx="640" cy="82" r="44" fill="#ffb881" opacity=".85"/>
          <path d="M0 215 Q95 120 190 210 Q285 140 390 216 Q510 118 620 212 Q710 150 800 195 V270 H0Z" fill="url(#runner-hills)"/>
          <path d="M0 240 Q125 175 260 235 Q375 165 490 240 Q625 175 800 231 V275 H0Z" fill="#29245b"/>
          <path d="M0 261 H800 V320 H0Z" fill="#141a40"/>
          <path d="M0 261 H800" stroke="#77e6df" strokeWidth="3" opacity=".8"/>
          <path ref={groundRef} d="M0 285 H800 M0 307 H800" stroke="#6553a2" strokeWidth="2" strokeDasharray="22 28" opacity=".45"/>
          <ellipse ref={shadowRef} cx="0" cy="0" rx="22" ry="5" transform={`translate(${RUNNER_X} 260)`} fill="#0b1030" opacity=".5"/>
          <g ref={playerRef} transform={`translate(${RUNNER_X} 0)`}>
            <g className={phase === 'running' ? 'runner-character running' : 'runner-character'}>
              <g className="runner-leg runner-leg-back"><path d="M-7 235 L-17 256" stroke="#a9a0f2" strokeWidth="8" strokeLinecap="round"/></g>
              <g className="runner-leg runner-leg-front"><path d="M5 235 L18 256" stroke="#c1b6ff" strokeWidth="8" strokeLinecap="round"/></g>
              <path d="M-7 233 Q-10 214 0 205 Q10 209 11 231Z" fill="#8a6cff"/>
              <path d="M0 214 L-16 225 M7 214 L18 221" stroke="#ffe0bf" strokeWidth="6" strokeLinecap="round"/>
              <circle cx="0" cy="197" r="11" fill="#ffe0bf"/>
              <path d="M-11 195 Q-8 181 4 185 Q12 187 11 194Z" fill="#26305a"/>
              <path d="M-8 207 Q-22 212 -27 205" stroke="#56e4df" strokeWidth="5" fill="none" strokeLinecap="round"/>
            </g>
          </g>
          <g ref={obstacleRef} transform={`translate(${INITIAL_OBSTACLE} 0)`}>
            <rect x="0" y="218" width="35" height="42" rx="7" fill="#ffb45c"/>
            <path d="M5 249 L15 229 M18 252 L28 232" stroke="#e87060" strokeWidth="5" strokeLinecap="round"/>
            <path d="M4 220 H31" stroke="#ffe3a8" strokeWidth="3" strokeLinecap="round"/>
          </g>
        </svg>
        {phase !== 'running' && phase !== 'complete' && (
          <div className="runner-overlay">
            <span className="runner-overlay-label">{phase === 'over' ? 'NICE RUN!' : phase === 'paused' ? 'TAKE A BREATHER' : 'READY, PLAYER ONE?'}</span>
            <strong>{phase === 'over' ? `You scored ${score}` : phase === 'paused' ? 'Run paused' : 'Jump into the action'}</strong>
            <p>{phase === 'over' ? 'One more round?' : phase === 'paused' ? 'Your run is waiting for you.' : 'Jump over the obstacles and see how far you can go.'}</p>
            <button type="button" onPointerDown={(event) => event.stopPropagation()} onClick={phase === 'paused' ? () => setPhase('running') : start}>{phase === 'over' ? 'Play again' : phase === 'paused' ? 'Resume' : 'Start running'}</button>
          </div>
        )}
      </div>
      <div className="runner-bottom">
        <span>Tap the scene or press Space / ↑ to jump</span>
        <div className="runner-actions">
          <button type="button" onClick={() => setPhase((current) => current === 'running' ? 'paused' : 'running')} disabled={phase !== 'running' && phase !== 'paused'}>{phase === 'paused' ? 'Resume' : 'Pause'}</button>
          <button type="button" onPointerDown={(event) => { if (event.button === 0) jump() }} onClick={(event) => { if (event.detail === 0) jump() }} disabled={phase !== 'running'}>Jump ↑</button>
        </div>
      </div>
    </div>
  )
}
