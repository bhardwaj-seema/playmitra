import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <div className="footer-brand">Play<span>Mitra</span></div>
          <p>Instant games. Zero downloads. All fun.</p>
        </div>
        <div className="footer-links">
          <Link to="/about/">About</Link>
          <Link to="/contact/">Contact</Link>
          <Link to="/privacy/">Privacy</Link>
          <Link to="/terms/">Terms</Link>
        </div>
      </div>
      <div className="copyright">© {new Date().getFullYear()} PlayMitra. Made for play.</div>
    </footer>
  )
}
