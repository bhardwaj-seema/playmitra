import test from 'node:test'
import assert from 'node:assert/strict'
import { getAdConfig } from './ads.js'

const valid = {
  VITE_ADS_ENABLED: 'true',
  VITE_ADS_PUBLISHER_ID: 'ca-pub-1234567890123456',
  VITE_ADS_HOME_SLOT: '1234567890',
  VITE_ADS_GAME_SLOT: '0987654321',
}

test('ads are opt-in and placements can be controlled independently', () => {
  assert.deepEqual(getAdConfig({}, 'home'), { mode: 'disabled' })
  assert.deepEqual(getAdConfig({ ...valid, VITE_ADS_GAME_ENABLED: 'false' }, 'game'), { mode: 'disabled' })
  assert.deepEqual(getAdConfig(valid, 'directory'), { mode: 'disabled' })
  assert.deepEqual(getAdConfig({ ...valid, VITE_ADS_DIRECTORY_ENABLED: 'true', VITE_ADS_DIRECTORY_SLOT: '1234567890' }, 'directory'), {
    mode: 'live', publisher: valid.VITE_ADS_PUBLISHER_ID, slot: '1234567890',
  })
})

test('development shows placeholders without IDs, while production requires valid IDs', () => {
  assert.deepEqual(getAdConfig({ VITE_ADS_ENABLED: 'true', DEV: true }, 'home'), { mode: 'placeholder' })
  assert.deepEqual(getAdConfig({ VITE_ADS_ENABLED: 'true' }, 'home'), { mode: 'invalid' })
  assert.deepEqual(getAdConfig({ ...valid, VITE_ADS_HOME_SLOT: '123' }, 'home'), { mode: 'invalid' })
  assert.deepEqual(getAdConfig({ ...valid, VITE_ADS_PUBLISHER_ID: 'pub-1234567890123456' }, 'home'), { mode: 'invalid' })
  assert.deepEqual(getAdConfig(valid, 'home'), { mode: 'live', publisher: valid.VITE_ADS_PUBLISHER_ID, slot: valid.VITE_ADS_HOME_SLOT })
})

test('the AdSense script is initialized only once and load errors are surfaced', async (t) => {
  const originalDocument = globalThis.document
  t.after(() => { globalThis.document = originalDocument })
  const scripts = []
  globalThis.document = {
    createElement: () => ({}),
    head: { appendChild: (script) => scripts.push(script) },
  }
  const { loadAdSense } = await import('./ads.js?loader-test')
  const first = loadAdSense(valid.VITE_ADS_PUBLISHER_ID)
  const second = loadAdSense(valid.VITE_ADS_PUBLISHER_ID)
  assert.equal(first, second)
  assert.equal(scripts.length, 1)
  scripts[0].onerror()
  await assert.rejects(first, /Unable to load/)
  await assert.rejects(loadAdSense('ca-pub-0000000000000000'), /publisher changed/)
})
