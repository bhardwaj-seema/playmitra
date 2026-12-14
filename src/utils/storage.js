const PREFIX = 'playmitra_'

export function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(PREFIX + key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Storage may be unavailable in private or restricted browser contexts.
  }
}

export const favoriteStore = {
  get: () => readStorage('favorites', []),
  toggle: (id) => {
    const current = favoriteStore.get()
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    writeStorage('favorites', next)
    return next
  },
}

export function addRecent(id) {
  const next = [id, ...readStorage('recently_played', []).filter((item) => item !== id)].slice(0, 12)
  writeStorage('recently_played', next)
}

export function getBest(id) {
  return readStorage('best_' + id, 0)
}

export function saveBest(id, score) {
  const best = getBest(id)
  if (score > best) {
    writeStorage('best_' + id, score)
    return score
  }
  return best
}
