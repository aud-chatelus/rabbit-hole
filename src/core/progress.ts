import type { Book, Card, Content, Film, Kind, Lesson, Progress } from './types.ts'

export const CARDS_PER_DAY = 5
/** Playing a film this long counts as today's card. Films can take several days. */
export const FILM_BITE_SECONDS = 10 * 60

export const POINTS = { curiosity: 5, lesson: 10, film: 50, quizAnswer: 5, fullDay: 20 } as const

/** The shape of a day: short things around one film, so it never opens with the longest card. */
const DAY_SHAPE: Kind[] = ['curiosity', 'lesson', 'film', 'curiosity', 'lesson']

export const keyOf = (card: Card) => `${card.kind}:${card.id}`

export function emptyProgress(): Progress {
  return {
    version: 1,
    updatedAt: 0,
    points: 0,
    finished: {},
    quizzes: {},
    films: {},
    booksOff: [],
    passed: [],
    today: null,
    fullDays: [],
  }
}

/** Today's date as YYYY-MM-DD. A day runs until 4am, so a late evening isn't cut in half. */
export function dayOf(now: Date): string {
  const d = new Date(now.getTime())
  d.setHours(d.getHours() - 4)
  const two = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
}

export function findLesson(content: Content, id: string): { book: Book; lesson: Lesson; index: number } | undefined {
  for (const book of content.books) {
    const index = book.lessons.findIndex((l) => l.id === id)
    if (index >= 0) return { book, lesson: book.lessons[index], index }
  }
  return undefined
}

function exists(content: Content, card: Card): boolean {
  if (card.kind === 'lesson') return findLesson(content, card.id) !== undefined
  const list = card.kind === 'film' ? content.films : content.curiosities
  return list.some((x) => x.id === card.id)
}

/** Each book's next unread lesson: extras last, then swapped away last, then least recently read book first. */
function nextLessons(content: Content, p: Progress, passedAt: (id: string) => number): string[] {
  return content.books
    .filter((b) => !p.booksOff.includes(b.id))
    .flatMap((b) => {
      const next = b.lessons.find((l) => !p.finished[`lesson:${l.id}`])
      if (!next) return []
      const last = b.lessons.map((l) => p.finished[`lesson:${l.id}`] ?? '').reduce((a, x) => (x > a ? x : a), '')
      return [{ id: next.id, last, extra: b.extra ? 1 : 0 }]
    })
    .sort((a, b) => a.extra - b.extra || passedAt(a.id) - passedAt(b.id) || a.last.localeCompare(b.last))
    .map((x) => x.id)
}

/** Unfinished items of a kind, best choice first. */
function candidates(kind: Kind, content: Content, p: Progress): string[] {
  const order = (id: string) => p.passed.indexOf(`${kind}:${id}`)
  if (kind === 'lesson') return nextLessons(content, p, order)
  const list = kind === 'film' ? content.films : content.curiosities
  const open = list.map((x) => x.id).filter((id) => !p.finished[`${kind}:${id}`])
  // A film already started comes first, so you return to it instead of collecting beginnings.
  const started = (id: string) => (kind === 'film' && p.films[id] && order(id) < 0 ? 0 : 1)
  return open.sort((a, b) => started(a) - started(b) || order(a) - order(b))
}

function pick(kind: Kind, content: Content, p: Progress, taken: Set<string>): Card | undefined {
  const order: Kind[] = [kind, 'curiosity', 'lesson', 'film']
  for (const k of order) {
    const id = candidates(k, content, p).find((c) => !taken.has(`${k}:${c}`))
    if (id) return { kind: k, id }
  }
  return undefined
}

/** Makes sure `today` holds the cards for `day`. Returns the same object if nothing changes. */
export function openDay(content: Content, p: Progress, day: string): Progress {
  if (p.today?.day === day && p.today.cards.every((c) => exists(content, c))) return p
  // Keep what was already done if a content update removed one of today's cards.
  const kept = p.today?.day === day ? p.today.cards.filter((c) => exists(content, c)) : []
  const taken = new Set(kept.map(keyOf))
  const cards = [...kept]
  const shape = [...DAY_SHAPE]
  for (const c of kept) {
    const at = shape.indexOf(c.kind)
    shape.splice(at < 0 ? 0 : at, 1)
  }
  for (const kind of shape) {
    const card = pick(kind, content, p, taken)
    if (!card) break
    taken.add(keyOf(card))
    cards.push(card)
  }
  const done = (p.today?.day === day ? p.today.done : []).filter((k) => taken.has(k))
  return { ...p, today: { day, cards, done } }
}

/** Replaces one of today's cards with another of the same kind. Returns p unchanged if there is none. */
export function swapCard(content: Content, p: Progress, card: Card): Progress {
  if (!p.today) return p
  const key = keyOf(card)
  const passed = [...p.passed.filter((k) => k !== key), key]
  const taken = new Set(p.today.cards.map(keyOf))
  const id = candidates(card.kind, content, { ...p, passed }).find((c) => !taken.has(`${card.kind}:${c}`))
  if (!id) return p
  const cards = p.today.cards.map((c) => (keyOf(c) === key ? { kind: card.kind, id } : c))
  return { ...p, passed, today: { ...p.today, cards } }
}

/** Ticks a card off today's list, and adds the full-day bonus with the last one. */
export function tickCard(p: Progress, key: string): Progress {
  const t = p.today
  if (!t || t.done.includes(key) || !t.cards.some((c) => keyOf(c) === key)) return p
  const done = [...t.done, key]
  const next = { ...p, today: { ...t, done } }
  if (done.length < t.cards.length || p.fullDays.includes(t.day)) return next
  return { ...next, points: p.points + POINTS.fullDay, fullDays: [...p.fullDays, t.day] }
}

/** Marks something finished. Points are given once, however often it is reopened. */
export function finish(p: Progress, card: Card, day: string): Progress {
  const key = keyOf(card)
  const next = p.finished[key]
    ? p
    : { ...p, finished: { ...p.finished, [key]: day }, points: p.points + POINTS[card.kind] }
  return tickCard(next, key)
}

/** Records a quiz. Trying again can add points for a better score, never take any away. */
export function recordQuiz(p: Progress, key: string, right: number): Progress {
  const before = p.quizzes[key]
  if (before !== undefined && right <= before) return p
  const gained = (right - (before ?? 0)) * POINTS.quizAnswer
  return { ...p, quizzes: { ...p.quizzes, [key]: right }, points: p.points + gained }
}

/** Notes where a film is and how many seconds were just played. */
export function recordWatching(p: Progress, film: Film, position: number, played: number, day: string): Progress {
  const before = p.films[film.id] ?? { position: 0, watched: 0, today: 0, day }
  const now = {
    position: Math.round(position),
    watched: before.watched + played,
    today: (before.day === day ? before.today : 0) + played,
    day,
  }
  const next = { ...p, films: { ...p.films, [film.id]: now } }
  return now.today >= FILM_BITE_SECONDS ? tickCard(next, `film:${film.id}`) : next
}

export const isDayDone = (p: Progress) =>
  p.today !== null && p.today.cards.length > 0 && p.today.done.length >= p.today.cards.length

/** How far down you are. Names only; nothing is ever lost. */
const DEPTHS: [number, string][] = [
  [0, 'Grass'],
  [100, 'Topsoil'],
  [300, 'Roots'],
  [700, 'Clay'],
  [1300, 'Old river bed'],
  [2200, 'Limestone'],
  [3500, 'Fossil beds'],
  [5000, 'Bedrock'],
]

export function depthOf(points: number): { name: string; next: { name: string; at: number } | null } {
  const i = DEPTHS.findLastIndex(([at]) => points >= at)
  const next = DEPTHS[i + 1]
  return { name: DEPTHS[Math.max(i, 0)][1], next: next ? { name: next[1], at: next[0] } : null }
}
