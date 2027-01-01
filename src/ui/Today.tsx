import { content } from '../content.ts'
import { depthOf, isDayDone, keyOf, swapCard } from '../core/progress.ts'
import { clock } from '../core/text.ts'
import { useProgress } from '../useProgress.ts'
import { cardInfo, linkTo } from './cardInfo.ts'

export function Today() {
  const { progress, update } = useProgress()
  const today = progress.today!
  const done = isDayDone(progress)
  const date = new Date(`${today.day}T12:00`).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="dig">
      <header className="surface">
        <p className="date">{date}</p>
        <h1>{done ? 'You reached the bottom.' : today.done.length ? 'Keep digging.' : 'Down the rabbit hole.'}</h1>
        <p className="standing">
          {progress.points} points, {depthOf(progress.points).name.toLowerCase()} level
        </p>
      </header>

      <ol className="strata">
        {today.cards.map((card, i) => {
          const info = cardInfo(card)
          if (!info) return null
          const key = keyOf(card)
          const ticked = today.done.includes(key)
          const film = card.kind === 'film' ? progress.films[card.id] : undefined
          const canSwap = !ticked && !film && swapCard(content, progress, card) !== progress
          return (
            <li key={key} className={`layer layer-${i + 1}${ticked ? ' dug' : ''}`}>
              <a href={linkTo(card)}>
                <span className="kind">
                  {info.label} <span className="length">{ticked ? 'Done' : info.length}</span>
                </span>
                <span className="title">{info.title}</span>
                {!ticked && <span className="detail">{film ? `Resume at ${clock(film.position)}` : info.detail}</span>}
              </a>
              {canSwap && (
                <button className="swap" onClick={() => update((p) => swapCard(content, p, card))} aria-label={`Swap ${info.title} for something else`}>
                  Swap
                </button>
              )}
            </li>
          )
        })}
      </ol>

      <Bedrock />
    </div>
  )
}

function Bedrock() {
  const { progress } = useProgress()
  const today = progress.today!
  if (today.cards.length === 0) {
    return (
      <section className="bedrock">
        <h2>You've dug up everything here.</h2>
        <p>Every lesson, film and curiosity is finished. Add more content, or switch a book back on in the Library.</p>
      </section>
    )
  }
  if (!isDayDone(progress)) {
    const left = today.cards.length - today.done.length
    return (
      <section className="bedrock">
        <p>Bedrock. {left === 1 ? 'One more and' : `${left} more and`} you're done for today.</p>
      </section>
    )
  }
  const found = today.cards.map(cardInfo).flatMap((i, n) => (i?.moment && progress.finished[keyOf(today.cards[n])] ? [i.moment] : []))
  const days = progress.fullDays.length
  return (
    <section className="bedrock finished">
      <h2>You're done for today.</h2>
      <p>That's all there is until tomorrow. Put the phone down, and tell someone your favourite of the five.</p>
      {found.length > 0 && (
        <p>
          <a href="#/timeline">{found.length === 1 ? 'One new moment' : `${found.length} new moments`} on your timeline</a>
        </p>
      )}
      <p className="quiet">{days === 1 ? 'Your first full day.' : `${days} full days so far.`} Come back whenever you like.</p>
    </section>
  )
}
