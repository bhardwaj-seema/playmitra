import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useParams, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import DirectoryPage from './pages/DirectoryPage'
import CollectionPage from './pages/CollectionPage'
import InfoPage from './pages/InfoPage'
import NotFound from './pages/NotFound'
import { gameInstructions, getGame } from './data/games'
import { getCategory } from './seo'
import Seo from './components/Seo'

const GameComponents = lazy(() => import('./games/GameComponents'))

function GameRoute({ prerender }) {
  const { gameId } = useParams()
  const game = getGame(gameId)
  if (!game) return <NotFound/>
  const preview = <main className="game-page"><div className="game-heading"><div><span className="eyebrow">{game.category} · {game.difficulty}</span><h1>{game.title}</h1><p>{game.description}</p></div></div><p>Play {game.title} free in your browser on PlayMitra. JavaScript is required to play.</p><section className="instructions"><h2>How to play</h2><p>{gameInstructions[gameId]}</p></section></main>
  if (prerender) return preview
  return <Suspense fallback={preview}><GameComponents gameId={gameId}/></Suspense>
}

function CategoryRoute() {
  const { slug } = useParams()
  if (!getCategory(slug)) return <NotFound/>
  return <DirectoryPage key={slug} categorySlug={slug}/>
}

export function AppContent({ prerender = false }) {
  const location = useLocation()
  return (
    <>
      <Seo/>
      <Header/>
      <Routes>
        <Route path="/" element={<HomePage/>}/>
        <Route path="/games" element={<DirectoryPage key={location.pathname}/>}/>
        <Route path="/games/:gameId" element={<GameRoute prerender={prerender}/>}/>
        <Route path="/category/:slug" element={<CategoryRoute/>}/>
        <Route path="/favorites" element={<CollectionPage type="favorites"/>}/>
        <Route path="/recently-played" element={<CollectionPage type="recent"/>}/>
        <Route path="/about" element={<InfoPage slug="about"/>}/>
        <Route path="/contact" element={<InfoPage slug="contact"/>}/>
        <Route path="/privacy" element={<InfoPage slug="privacy"/>}/>
        <Route path="/terms" element={<InfoPage slug="terms"/>}/>
        <Route path="*" element={<NotFound/>}/>
      </Routes>
      <Footer/>
    </>
  )
}

export default function App() {
  return <BrowserRouter><AppContent/></BrowserRouter>
}
