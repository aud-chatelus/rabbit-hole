import { content } from '../content.ts'
import { findLesson } from '../core/progress.ts'
import { curiosityMinutes, lessonMinutes, runtime } from '../core/text.ts'
import type { Card, Moment } from '../core/types.ts'

export interface CardInfo {
  label: string
  title: string
  detail: string
  length: string
  moment?: Moment
}

/** What a card says about itself in lists. */
export function cardInfo(card: Card): CardInfo | null {
  if (card.kind === 'lesson') {
    const found = findLesson(content, card.id)
    if (!found) return null
    const { book, lesson, index } = found
    return {
      label: 'Book lesson',
      title: lesson.title,
      detail: `${book.title}, ${index + 1} of ${book.lessons.length}`,
      length: `${Math.round(lessonMinutes(lesson))} min`,
      moment: lesson.moment,
    }
  }
  if (card.kind === 'film') {
    const film = content.films.find((f) => f.id === card.id)
    return film ? { label: 'Documentary', title: film.title, detail: film.channel, length: runtime(film.seconds), moment: film.moment } : null
  }
  const c = content.curiosities.find((x) => x.id === card.id)
  return c ? { label: 'Curiosity', title: c.title, detail: c.moment.when ?? String(c.moment.year), length: `${curiosityMinutes(c)} min`, moment: c.moment } : null
}

export const linkTo = (card: Card) => `#/${card.kind}/${card.id}`
