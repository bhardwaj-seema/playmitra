import { readStorage, writeStorage } from '../../utils/storage.js'

const KEY = 'arrow_escape_progress'
const defaults = { unlocked: 1, completed: {}, bestScores: {}, bestTimes: {}, daily: {}, sound: true, gamesPlayed: 0 }

export function loadProgress() {
  const saved = readStorage(KEY, {})
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return { ...defaults }
  const object = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  return {
    unlocked: Number.isInteger(saved.unlocked) && saved.unlocked >= 1 ? Math.min(saved.unlocked, 50) : 1,
    completed: object(saved.completed),
    bestScores: object(saved.bestScores),
    bestTimes: object(saved.bestTimes),
    daily: object(saved.daily),
    sound: typeof saved.sound === 'boolean' ? saved.sound : true,
    gamesPlayed: Number.isInteger(saved.gamesPlayed) && saved.gamesPlayed >= 0 ? saved.gamesPlayed : 0,
  }
}

export function saveProgress(progress) {
  writeStorage(KEY, progress)
}

export function recordCompletion(progress, { mode, level, seed, score, seconds }) {
  const key = `${mode}-${mode === 'daily' ? seed : level}`
  const previousScore = Number(progress.bestScores[key]) || 0
  const previousTime = Number(progress.bestTimes[key]) || Infinity
  return {
    ...progress,
    unlocked: mode === 'classic' ? Math.min(50, Math.max(progress.unlocked, level + 1)) : progress.unlocked,
    completed: { ...progress.completed, [key]: true },
    bestScores: { ...progress.bestScores, [key]: Math.max(previousScore, score) },
    bestTimes: { ...progress.bestTimes, [key]: Math.min(previousTime, seconds) },
    daily: mode === 'daily' ? { ...progress.daily, [seed]: true } : progress.daily,
    gamesPlayed: progress.gamesPlayed + 1,
  }
}
