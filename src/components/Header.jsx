import { Link, NavLink } from 'react-router-dom'
import { Heart, Clock3, Menu, Search } from 'lucide-react'
import { useState } from 'react'

export default function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="header">
      <div className="header-inner">
        <Link className="logo" to="/" aria-label="PlayMitra home">
          <span className="logo-mark">P</span>
          <span>Play<span>Mitra</span></span>
        </Link>
        <nav className={open ? 'nav open' : 'nav'} aria-label="Main navigation">
          <NavLink to="/" onClick={() => setOpen(false)}>Home</NavLink>
          <NavLink to="/games/" onClick={() => setOpen(false)}>All Games</NavLink>
          <NavLink to="/favorites/" onClick={() => setOpen(false)}>Favorites</NavLink>
          <NavLink to="/recently-played/" onClick={() => setOpen(false)}>Recent</NavLink>
        </nav>
        <div className="header-actions">
          <Link className="icon-button" to="/games/" aria-label="Search games"><Search size={20}/></Link>
          <Link className="icon-button mobile-hide" to="/favorites/" aria-label="Favorite games"><Heart size={20}/></Link>
          <Link className="icon-button mobile-hide" to="/recently-played/" aria-label="Recently played"><Clock3 size={20}/></Link>
          <button className="icon-button menu-button" onClick={() => setOpen(!open)} aria-label="Toggle menu"><Menu size={22}/></button>
        </div>
      </div>
    </header>
  )
}
