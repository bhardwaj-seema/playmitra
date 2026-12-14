import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { createServer } from 'vite'
import { getSeo, indexablePaths } from '../src/seo.js'

const dist = join(process.cwd(), 'dist')
const template = await readFile(join(dist, 'index.html'), 'utf8')
const escape = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const seoBlock = (seo) => {
  const title = escape(seo.title)
  const description = escape(seo.description)
  const url = seo.url && escape(seo.url)
  return `<!-- seo:start -->
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="robots" content="${seo.noindex ? 'noindex, follow' : 'index, follow'}" />
    ${url ? `<link rel="canonical" href="${url}" />` : ''}
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="PlayMitra" />
    ${url ? `<meta property="og:url" content="${url}" />` : ''}
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <!-- seo:end -->`
}

if (!template.includes('<!-- seo:start -->') || !template.includes('<!-- seo:end -->') || !template.includes('<div id="root"></div>')) {
  throw new Error('Production HTML template is missing the SEO markers or root element')
}

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
try {
  const { AppContent } = await server.ssrLoadModule('/src/App.jsx')
  const routes = [...indexablePaths, '/favorites', '/recently-played', '/404']
  for (const route of routes) {
    const body = renderToStaticMarkup(React.createElement(StaticRouter, { location: route },
      React.createElement(AppContent, { prerender: true })))
    const html = template
      .replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, () => seoBlock(getSeo(route)))
      .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
    const output = route === '/' ? join(dist, 'index.html') : route === '/404' ? join(dist, '404.html') : join(dist, route.slice(1), 'index.html')
    await mkdir(dirname(output), { recursive: true })
    await writeFile(output, html)
  }
  const urls = indexablePaths.map((path) => `  <url><loc>${escape(getSeo(path).url)}</loc></url>`).join('\n')
  await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
  console.log(`Prerendered ${routes.length} pages and generated sitemap.xml`)
} finally {
  await server.close()
}
