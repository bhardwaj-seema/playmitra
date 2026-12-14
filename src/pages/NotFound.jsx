import { Link } from 'react-router-dom'

export default function NotFound() {
  return <main className="page-container not-found"><span>404</span><h1>That level is missing</h1><p>The page you requested could not be found.</p><Link className="primary-button" to="/">Back to home</Link></main>
}
