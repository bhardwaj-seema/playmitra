import { Link } from 'react-router-dom'
import { Play } from 'lucide-react'

export default function GameCard({ game }) {
  return (
    <Link className="game-card" to={`/games/${game.id}/`}>
      <div className={`card-art art-${game.id}`}>
        <span className="card-category">{game.category}</span>
        <span className="card-icon">{game.icon}</span>
        <span className="play-pill"><Play size={14} fill="currentColor"/> Play now</span>
      </div>
      <div className="card-content">
        <div><h3>{game.title}</h3><p>{game.difficulty} · {game.category}</p></div>
        <span className="card-arrow" aria-hidden="true">↗</span>
      </div>
    </Link>
  )
}
