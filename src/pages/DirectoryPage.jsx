import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { games, categories } from '../data/games'
import { categorySlug as toCategorySlug, getCategory } from '../seo'
import GameCard from '../components/GameCard'
import AdSlot from '../components/AdSlot'

export default function DirectoryPage({ categorySlug }) {
  const { search } = useLocation()
  const [query, setQuery] = useState(() => new URLSearchParams(search).get('q') || '')
  const category = categorySlug ? getCategory(categorySlug) : 'All'
  const queryString = query ? `?${new URLSearchParams({ q: query })}` : ''
  const filtered = useMemo(() => games.filter((game) =>
    (category === 'All' || game.category.toLowerCase() === category.toLowerCase()) &&
    `${game.title} ${game.description} ${game.category}`.toLowerCase().includes(query.toLowerCase())
  ), [query, category])
  return (
    <main className="page-container">
      <div className="page-heading"><span className="eyebrow">EXPLORE</span><h1>{category === 'All' ? 'All games' : category}</h1></div>
      <div className="directory-tools"><div className="search-box"><Search size={20}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search games" aria-label="Search games"/></div></div>
      <div className="category-strip directory-categories">{categories.map((item) => <Link key={item} className={category === item ? 'active' : ''} to={`${item === 'All' ? '/games/' : `/category/${toCategorySlug(item)}/`}${queryString}`}>{item}</Link>)}</div>
      <AdSlot label="Game directory banner"/>
      {filtered.length ? <div className="game-grid">{filtered.map((game) => <GameCard key={game.id} game={game}/>)}</div> : <div className="empty-state">No games match your search.</div>}
    </main>
  )
}
