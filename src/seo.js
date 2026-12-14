import { categories, games } from './data/games.js'

export const SITE_URL = 'https://playmitra.com'
export const categorySlug = (category) => category.toLowerCase().replace(/\s+/g, '-')
export const getCategory = (slug) => categories.slice(1).find((category) => categorySlug(category) === slug)

const pages = {
  '/': ['Free Online Games for Every Break', 'Play free browser games on PlayMitra, including puzzles, arcade favorites, card games and brain games. No downloads required.'],
  '/games': ['All Free Online Games', 'Browse PlayMitra’s collection of free online games, from arcade classics to puzzles and brain games.'],
  '/about': ['About PlayMitra', 'Learn about PlayMitra, a free instant-play gaming portal for quick breaks and casual fun.'],
  '/contact': ['Contact PlayMitra', 'Get in touch with PlayMitra about questions, bugs or game suggestions.'],
  '/privacy': ['Privacy Policy', 'Read how PlayMitra uses browser storage for favorites, recent games, preferences and scores.'],
  '/terms': ['Terms and Conditions', 'Read the terms and conditions for playing games on PlayMitra.'],
  '/favorites': ['Favorite Games', 'Find games you have saved on this device.', true],
  '/recently-played': ['Recently Played Games', 'Find games you have recently played on this device.', true],
}

export const indexablePaths = [
  '/', '/games',
  ...categories.slice(1).map((category) => `/category/${categorySlug(category)}`),
  ...games.map((game) => `/games/${game.id}`),
  '/about', '/contact', '/privacy', '/terms',
]

export function getSeo(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/'
  const game = games.find((item) => path === `/games/${item.id}`)
  const category = path.startsWith('/category/') ? getCategory(path.slice('/category/'.length)) : undefined
  let page = pages[path]
  if (game) page = [`Play ${game.title} Online`, `${game.description} Play ${game.title} free in your browser on PlayMitra.`]
  else if (category) page = [`Free ${category} Games`, `Explore free ${category.toLowerCase()} games on PlayMitra. Play instantly in your browser with no downloads.`]
  if (!page) return { title: 'Page Not Found | PlayMitra', description: 'The requested page could not be found.', noindex: true, url: null }
  return { title: `${page[0]} | PlayMitra`, description: page[1], noindex: Boolean(page[2]), url: `${SITE_URL}${path === '/' ? '/' : `${path}/`}` }
}
