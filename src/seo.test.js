import test from 'node:test'
import assert from 'node:assert/strict'
import { categories, games } from './data/games.js'
import { categorySlug, getSeo, indexablePaths } from './seo.js'

test('public routes have unique absolute canonical URLs and route-specific metadata', () => {
  assert.equal(new Set(indexablePaths).size, indexablePaths.length)
  for (const path of indexablePaths) {
    const seo = getSeo(path)
    assert.equal(seo.url, `https://playmitra.com${path === '/' ? '/' : `${path}/`}`)
    assert.equal(seo.noindex, false)
    assert.ok(seo.title && seo.description)
  }
  for (const game of games) assert.match(getSeo(`/games/${game.id}`).title, new RegExp(game.title))
  for (const category of categories.slice(1)) assert.ok(indexablePaths.includes(`/category/${categorySlug(category)}`))
})

test('personal and unknown routes are not indexable', () => {
  assert.equal(getSeo('/favorites').noindex, true)
  assert.equal(getSeo('/recently-played').noindex, true)
  assert.equal(getSeo('/games/not-a-game').noindex, true)
  assert.equal(getSeo('/category/not-a-category').url, null)
  assert.equal(getSeo('/games/snake/').url, 'https://playmitra.com/games/snake/')
  assert.equal(getSeo('/games/snake').url, 'https://playmitra.com/games/snake/')
})
