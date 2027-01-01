import type { Curiosity, Lesson, Question } from './types.ts'

const count = (parts: string[]) => parts.join(' ').split(/\s+/).filter(Boolean).length
const quizWords = (quiz: Question[]) => count(quiz.flatMap((q) => [q.q, q.right, ...q.wrong, q.why]))

/** Ten seconds to think about and answer each quiz question, on top of reading it. */
const ANSWERING = 1 / 6

/** Minutes at an unhurried 200 words a minute, quiz included. The content check uses this too. */
export const lessonMinutes = (l: Lesson) =>
  (count([l.title, ...l.idea, ...l.example, l.try, l.caveat ?? '']) + quizWords(l.quiz)) / 200 + l.quiz.length * ANSWERING

export const curiosityMinutes = (c: Curiosity) => Math.max(1, Math.round(count([c.guess.q, ...c.story]) / 200))

export function clock(seconds: number): string {
  const s = Math.floor(seconds)
  const two = (n: number) => String(n).padStart(2, '0')
  const h = Math.floor(s / 3600)
  return h ? `${h}:${two(Math.floor((s % 3600) / 60))}:${two(s % 60)}` : `${Math.floor(s / 60)}:${two(s % 60)}`
}

export function runtime(seconds: number): string {
  const m = Math.round(seconds / 60)
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim()
}

export const yearLabel = (year: number) => (year < 0 ? `${-year} BCE` : year < 1000 ? `${year} CE` : String(year))

/** Same order every time for the same text, so options don't jump about when reopened. */
export function shuffled<T>(items: T[], seedText: string): T[] {
  let seed = 2166136261
  for (const ch of seedText) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619)
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822507) + 1
    const j = (seed >>> 0) % (i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
