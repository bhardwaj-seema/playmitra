import { useEffect, useState } from 'react'
import { Heart, RotateCcw } from 'lucide-react'
import { favoriteStore, addRecent } from '../utils/storage'
import AdSlot from './AdSlot'
import GameCard from './GameCard'
import { games } from '../data/games'

export default function GameLayout({ game, children, instructions, onRestart }) {
  const [favorites, setFavorites] = useState(favoriteStore.get())

  useEffect(() => {
    addRecent(game.id)
  }, [game.id])

  const toggleFavorite = () => setFavorites(favoriteStore.toggle(game.id))

  return (
    <main className="game-page">
      <div className="game-heading">
        <div>
          <span className="eyebrow">{game.category} · {game.difficulty}</span>
          <h1>{game.icon} {game.title}</h1>
          <p>{game.description}</p>
        </div>
        <button className={`favorite-button ${favorites.includes(game.id) ? 'active' : ''}`} onClick={toggleFavorite} aria-pressed={favorites.includes(game.id)}>
          <Heart size={19} fill={favorites.includes(game.id) ? 'currentColor' : 'none'} /> Favorite
        </button>
      </div>
      <div className="game-toolbar">
        <div className="game-status"><span className="status-dot"/> Ready to play <span>·</span> {game.category}</div>
        {onRestart && <button className="restart-button" onClick={onRestart}><RotateCcw size={18}/> Restart</button>}
      </div>
      <div className="game-stage">{children}</div>
      <AdSlot label="Below game advertisement" />
      <section className="instructions">
        <h2>How to play</h2>
        <p>{instructions}</p>
      </section>
      <section>
        <div className="section-heading"><h2>More games</h2></div>
        <div className="game-grid">{games.filter((item) => item.id !== game.id).slice(0, 4).map((item) => <GameCard key={item.id} game={item}/>)}</div>
      </section>
    </main>
  )
}
