import { games } from '../data/games'
import { readStorage } from '../utils/storage'
import GameCard from '../components/GameCard'

export default function CollectionPage({ type }) {
  const favoriteIds = readStorage(type === 'favorites' ? 'favorites' : 'recently_played', [])
  const collection = favoriteIds.map((id) => games.find((game) => game.id === id)).filter(Boolean)
  return (
    <main className="page-container">
      <div className="page-heading"><span className="eyebrow">{type === 'favorites' ? 'SAVED FOR LATER' : 'KEEP PLAYING'}</span><h1>{type === 'favorites' ? 'Favorite games' : 'Recently played'}</h1></div>
      {collection.length ? <div className="game-grid">{collection.map((game) => <GameCard key={game.id} game={game}/>)}</div> : <div className="empty-state">{type === 'favorites' ? 'Tap the heart on a game to add it here.' : 'Games you play will appear here.'}</div>}
    </main>
  )
}
