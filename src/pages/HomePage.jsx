import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ArrowRight, Gamepad2, Sparkles, Zap } from 'lucide-react'
import { games, categories } from '../data/games'
import { readStorage } from '../utils/storage'
import GameCard from '../components/GameCard'
import AdSlot from '../components/AdSlot'

export default function HomePage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const filtered = useMemo(() => games.filter((game) =>
    (category === 'All' || game.category === category) &&
    `${game.title} ${game.description} ${game.category}`.toLowerCase().includes(query.toLowerCase())
  ), [query, category])
  const recentIds = readStorage('recently_played', [])
  const recent = recentIds.map((id) => games.find((game) => game.id === id)).filter(Boolean)

  return (
    <main>
      <section className="hero-section">
        <div className="hero-copy">
          <div className="hero-kicker"><Sparkles size={14}/> THE PLAYMITRA ARCADE <span className="hero-live"><i/> OPEN NOW</span></div>
          <h1>Ready, player<br/><span>one?</span></h1>
          <p>Pick a game, chase a high score, and jump straight into the fun. Your next favorite is one click away.</p>
          <div className="hero-actions">
            <Link to="/games/" className="hero-cta"><Gamepad2 size={19}/> Enter the arcade <ArrowRight size={17}/></Link>
            <span><Zap size={15}/> Free to play · No downloads</span>
          </div>
          <div className="hero-stats" aria-label="Arcade highlights">
            <div><strong>{games.length}</strong><span>GAMES</span></div>
            <i/>
            <div><strong>0</strong><span>DOWNLOADS</span></div>
            <i/>
            <div><strong>100%</strong><span>FREE TO PLAY</span></div>
          </div>
          <div className="search-box">
            <Search size={20}/>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${games.length} games...`} aria-label="Search games"/>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-ring hero-ring-one"/>
          <div className="hero-ring hero-ring-two"/>
          <div className="arcade-console">
            <div className="console-screen"><span>PLAYER 01</span><strong>READY?</strong><small>LET'S PLAY</small></div>
            <div className="console-controls"><span className="console-cross">+</span><span className="console-buttons">● ●</span></div>
          </div>
          <div className="orb orb-one"><span>🔢</span><small>2048</small></div>
          <div className="orb orb-two"><span>🐍</span><small>SNAKE</small></div>
          <div className="orb orb-three"><span>♠</span><small>CLASSICS</small></div>
        </div>
      </section>
      <div className="category-heading">
        <span>CHOOSE YOUR MODE</span>
        <span>FIND YOUR NEXT FAVORITE</span>
      </div>
      <section className="category-strip" aria-label="Game categories">
        {categories.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}
      </section>
      {query || category !== 'All' ? (
        <section className="content-section">
          <div className="section-heading"><div><span className="eyebrow">DISCOVER</span><h2>Search results</h2></div></div>
          {filtered.length ? <div className="game-grid">{filtered.map((game) => <GameCard key={game.id} game={game}/>)}</div> : <div className="empty-state">No games found. Try another search.</div>}
        </section>
      ) : (
        <>
          <section className="content-section">
            <div className="section-heading"><div><span className="eyebrow">START HERE</span><h2>Pick your next game</h2></div><Link to="/games/">See all {games.length} <ArrowRight size={17}/></Link></div>
            <div className="game-grid">{games.filter((game) => game.featured).slice(0, 5).map((game) => <GameCard key={game.id} game={game}/>)}</div>
          </section>
          {recent.length > 0 && <section className="content-section"><div className="section-heading"><div><span className="eyebrow">YOUR HISTORY</span><h2>Recently played</h2></div><Link to="/recently-played/">View all <ArrowRight size={17}/></Link></div><div className="game-grid">{recent.slice(0, 5).map((game) => <GameCard key={game.id} game={game}/>)}</div></section>}
          <AdSlot label="Homepage banner" />
          <section className="content-section">
            <div className="section-heading"><div><span className="eyebrow">THE ARCADE NEVER CLOSES</span><h2>Keep the fun going</h2></div><Link to="/games/">Explore all <ArrowRight size={17}/></Link></div>
            <div className="game-grid">{games.slice().reverse().slice(0, 5).map((game) => <GameCard key={game.id} game={game}/>)}</div>
          </section>
        </>
      )}
    </main>
  )
}
