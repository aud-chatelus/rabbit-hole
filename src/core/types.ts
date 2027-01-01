/** One quiz question. Options are shuffled when shown, so the data just names the right one. */
export interface Question {
  q: string
  right: string
  wrong: string[]
  why: string
}

/** A point on the history timeline. Years before the common era are negative. */
export interface Moment {
  year: number
  /** How to show the date when a bare year would mislead, e.g. "about 9500 BCE". */
  when?: string
  title: string
  text: string
}

export interface Lesson {
  id: string
  title: string
  idea: string[]
  example: string[]
  try: string
  quiz: Question[]
  moment?: Moment
  /** Shown to the reader when a claim is disputed or comes with a catch. */
  caveat?: string
  sources: string[]
}

export interface Book {
  id: string
  title: string
  author: string
  year: number
  about: string
  /** Extras join the daily cards only once the other books are read. */
  extra?: true
  lessons: Lesson[]
}

export interface Film {
  id: string
  videoId: string
  title: string
  channel: string
  channelId: string
  seconds: number
  embeddable: boolean
  /** How many countries YouTube says it can be watched in (249 = everywhere). */
  countries: number
  checked: string
  hook: string
  quiz: Question[]
  moment: Moment
  sources: string[]
}

export interface Curiosity {
  id: string
  title: string
  guess: { q: string; right: string; wrong: string[] }
  story: string[]
  moment: Moment
  sources: string[]
}

export interface Content {
  books: Book[]
  films: Film[]
  curiosities: Curiosity[]
}

export type Kind = 'lesson' | 'film' | 'curiosity'

export interface Card {
  kind: Kind
  id: string
}

export interface FilmProgress {
  /** Where to resume, in seconds. */
  position: number
  /** Seconds actually played, all days together. */
  watched: number
  /** Seconds played on `day`. */
  today: number
  day: string
}

export interface Progress {
  version: 1
  /** Set on every change, so a later sync can tell which copy is newer. */
  updatedAt: number
  points: number
  /** Finished items, "kind:id" -> the day it was finished. */
  finished: Record<string, string>
  /** Best quiz score, "kind:id" -> right answers. */
  quizzes: Record<string, number>
  films: Record<string, FilmProgress>
  /** Books the user has switched off. */
  booksOff: string[]
  /** Films and curiosities the user swapped away, oldest first. They come back last. */
  passed: string[]
  today: { day: string; cards: Card[]; done: string[] } | null
  /** Days on which all cards were done. Only ever grows. */
  fullDays: string[]
}
