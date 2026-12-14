import { useEffect, useState } from 'react'
import { createFocusRound, FOCUS_LEVELS, selectFocusNumber, updateFocusTime } from './focusCircleEngine'
import './focusCircle.css'

export default function FocusCircle({ level = 0, onLevelComplete }) {
  const [round, setRound] = useState(null)
  const [holding, setHolding] = useState(false)
  const [hovering, setHovering] = useState(false)
  const config = FOCUS_LEVELS[level ? level - 1 : 0]

  useEffect(() => {
    if (round?.phase !== 'playing') return
    const timer = setInterval(() => setRound((current) => updateFocusTime(current, performance.now())), 100)
    return () => clearInterval(timer)
  }, [round?.phase])

  useEffect(() => {
    if (level && round?.phase === 'won') onLevelComplete()
  }, [level, onLevelComplete, round?.phase])

  const start = () => {
    setHolding(false)
    setHovering(false)
    setRound(createFocusRound(performance.now(), config))
  }
  const playing = round?.phase === 'playing'
  const completed = round ? round.next - 1 : 0
  const seconds = Math.ceil((round?.remaining ?? config.seconds * 1000) / 1000)
  const rings = config.count === 20 ? [12, 8] : config.count === 25 ? [12, 8, 5] : [14, 10, 6]
  const radii = config.count === 20 ? [41, 23] : [41, 26, 12]

  return (
    <div className="focus-game">
      <div className="focus-hud">
        <div><span>TIME LEFT</span><strong className={seconds <= 5 && playing ? 'focus-urgent' : ''}>{seconds}<small> sec</small></strong></div>
        <div><span>FOUND</span><strong>{completed}<small> / {config.count}</small></strong></div>
        <div><span>NEXT NUMBER</span><strong>{playing ? round.next : '—'}</strong></div>
      </div>
      <div
        className={`focus-board${config.count > 20 ? ' focus-board-dense' : ''}${playing ? ' is-playing' : ''}${holding || hovering ? ' is-held' : ''}`}
        aria-label="Shuffled number circle"
        onPointerOver={(event) => {
          if (event.pointerType === 'mouse' && event.target instanceof Element && event.target.closest('.focus-number')) setHovering(true)
        }}
        onPointerOut={(event) => {
          if (event.pointerType === 'mouse' && !(event.relatedTarget instanceof Element && event.relatedTarget.closest('.focus-number'))) setHovering(false)
        }}
      >
        {round && rings.map((size, ring) => {
          const startIndex = rings.slice(0, ring).reduce((total, count) => total + count, 0)
          return <div key={ring} className={`focus-ring${ring % 2 ? ' reverse' : ''}`}>
            {round.numbers.slice(startIndex, startIndex + size).map((number, position) => {
              const angle = 2 * Math.PI * position / size - Math.PI / 2
              const radius = radii[ring]
              return <button
                type="button"
                key={number}
                className={`focus-number${number < round.next ? ' found' : ''}`}
                style={{ left: `${50 + radius * Math.cos(angle)}%`, top: `${50 + radius * Math.sin(angle)}%` }}
                disabled={!playing || number < round.next}
                onPointerDown={(event) => {
                  if (event.pointerType === 'mouse' || !event.isPrimary) return
                  event.currentTarget.setPointerCapture(event.pointerId)
                  setHovering(false)
                  setHolding(true)
                }}
                onPointerUp={() => setHolding(false)}
                onPointerCancel={() => setHolding(false)}
                onLostPointerCapture={() => setHolding(false)}
                onClick={() => setRound((current) => selectFocusNumber(current, number, performance.now()))}
                aria-label={`Number ${number}`}
              >{number}</button>
            })}
          </div>
        })}
        {config.count === 20 && <div className="focus-center" aria-hidden="true"><span>✦</span><small>STAY<br/>FOCUSED</small></div>}
        {!playing && <div className="focus-overlay">
          <span>{round?.phase === 'won' ? 'CHALLENGE COMPLETE' : round?.phase === 'lost' ? 'TIME IS UP' : 'THE FOCUS CHALLENGE'}</span>
          <strong>{round?.phase === 'won' ? 'Amazing focus!' : round?.phase === 'lost' ? `${completed} numbers found` : 'Ready to focus?'}</strong>
          <p>{round?.phase === 'won' ? `You found all ${config.count} numbers!` : round?.phase === 'lost' ? 'Take a breath and try again.' : `Find 1 to ${config.count} in order before the ${config.seconds} seconds are up.`}</p>
          <button type="button" onClick={start}>{round ? 'Play again' : 'Start challenge'}</button>
        </div>}
      </div>
      <p className="focus-feedback" role="status">{round?.mistake && playing ? `Not quite! Find ${round.next} next.` : playing ? `Find ${round.next} next` : 'Numbers are shuffled each round.'}</p>
    </div>
  )
}
