import { content } from '../content.ts'
import { keyOf } from '../core/progress.ts'
import { yearLabel } from '../core/text.ts'
import type { Card, Moment } from '../core/types.ts'
import { useProgress } from '../useProgress.ts'
import { linkTo } from './cardInfo.ts'

const ERAS: { name: string; from: number }[] = [
  { name: 'The last hundred years', from: 1920 },
  { name: 'Steam and steel', from: 1750 },
  { name: 'Sails and printing', from: 1450 },
  { name: 'The Middle Ages', from: 500 },
  { name: 'The ancient world', from: -3200 },
  { name: 'Before writing', from: -300000 },
  { name: 'Before people', from: -Infinity },
]

const moments: { card: Card; moment: Moment }[] = [
  ...content.books.flatMap((b) => b.lessons.flatMap((l) => (l.moment ? [{ card: { kind: 'lesson' as const, id: l.id }, moment: l.moment }] : []))),
  ...content.films.map((f) => ({ card: { kind: 'film' as const, id: f.id }, moment: f.moment })),
  ...content.curiosities.map((c) => ({ card: { kind: 'curiosity' as const, id: c.id }, moment: c.moment })),
].sort((a, b) => b.moment.year - a.moment.year)

/** Newest at the top, oldest at the bottom, the way layers of earth lie. */
export function Timeline() {
  const { progress } = useProgress()
  const isFound = (c: Card) => keyOf(c) in progress.finished
  const total = moments.filter((m) => isFound(m.card)).length

  return (
    <div className="timeline">
      <header className="surface">
        <h1>Your timeline</h1>
        <p className="standing">{total === 0 ? 'The deeper you go, the older it gets. Finish a card to uncover your first moment.' : `${total} of ${moments.length} moments uncovered`}</p>
      </header>
      {ERAS.map((era, i) => {
        const until = ERAS[i - 1]?.from ?? Infinity
        const here = moments.filter((m) => m.moment.year >= era.from && m.moment.year < until)
        if (here.length === 0) return null
        const found = here.filter((m) => isFound(m.card))
        const hidden = here.length - found.length
        return (
          <section key={era.name} className={`era era-${i + 1}`}>
            <h2>{era.name}</h2>
            <ol>
              {found.map(({ card, moment }) => (
                <li key={keyOf(card)}>
                  <a href={linkTo(card)}>
                    <span className="year">{moment.when ?? yearLabel(moment.year)}</span>
                    <span className="title">{moment.title}</span>
                    <span className="detail">{moment.text}</span>
                  </a>
                </li>
              ))}
            </ol>
            {hidden > 0 && (
              <p className="buried">
                <span className="stones" aria-hidden="true">{here.filter((m) => !isFound(m.card)).map((m) => <i key={keyOf(m.card)} />)}</span>
                {hidden} still buried
              </p>
            )}
          </section>
        )
      })}
    </div>
  )
}
