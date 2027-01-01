import { emptyProgress } from './progress.ts'
import type { Progress } from './types.ts'

/**
 * Where progress is kept. Everything else in the app talks to this, so an online
 * store (to share progress between Safari and the home-screen app) can replace it.
 */
export interface ProgressStore {
  load(): Progress
  save(p: Progress): void
}

const KEY = 'rabbit-hole.progress'

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)

/** Reads saved progress. Returns null if it isn't progress at all. */
export function parseProgress(text: string): Progress | null {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return null
  }
  if (!isRecord(data) || data.version !== 1) return null
  const ok =
    Number.isFinite(data.points) &&
    Number.isFinite(data.updatedAt) &&
    [data.finished, data.quizzes, data.films].every(isRecord) &&
    [data.booksOff, data.passed, data.fullDays].every(Array.isArray) &&
    (data.today === null || (isRecord(data.today) && Array.isArray(data.today.cards) && Array.isArray(data.today.done)))
  return ok ? (data as unknown as Progress) : null
}

export const deviceStore: ProgressStore = {
  load() {
    const text = localStorage.getItem(KEY)
    if (text === null) return emptyProgress()
    const p = parseProgress(text)
    if (p) return p
    // Never silently throw progress away: keep the unreadable copy under another name.
    localStorage.setItem(`${KEY}.unreadable`, text)
    return emptyProgress()
  },
  save(p) {
    localStorage.setItem(KEY, JSON.stringify(p))
  },
}
