# PlayMitra

Install dependencies with `npm install`, start development with `npm run dev`, and create the production site with `npm run build`.

## Search and deployment

The production build prerenders public pages and generates `dist/sitemap.xml` from the game and category catalog. Canonical and sitemap URLs use `https://playmitra.com`; update `SITE_URL` in `src/seo.js` and the sitemap URL in `public/robots.txt` if the production domain changes.

Deploy the contents of `dist` with directory index pages enabled (for example, `/games/snake/` serves `/games/snake/index.html`). Redirect slashless page URLs to their trailing-slash versions. Configure unknown paths to return `404.html` with an HTTP 404 status rather than a blanket 200 response. Configure HTTPS and redirect other hostnames to the canonical domain. The games require JavaScript.

Favorites and recently played are device-specific and marked `noindex`. The social metadata has no preview image yet. Replace the example contact email in the contact page before publishing.
