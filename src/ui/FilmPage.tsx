import { useState } from 'react'
import { content } from '../content.ts'
import { FILM_BITE_SECONDS, POINTS, finish, recordWatching, tickCard } from '../core/progress.ts'
import { clock, runtime } from '../core/text.ts'
import { useProgress } from '../useProgress.ts'
import { FilmPlayer } from './FilmPlayer.tsx'
import { NewMoment, NotFound, PageTop, Sources } from './parts.tsx'
import { Quiz } from './Quiz.tsx'

/** Reaching the end counts as finishing if at least this much was really played. */
const ENOUGH = 0.6

export function FilmPage({ id }: { id: string }) {
  const { progress, update } = useProgress()
  const film = content.films.find((f) => f.id === id)
  const [blocked, setBlocked] = useState(false)
  const [ended, setEnded] = useState(false)
  if (!film) return <NotFound />

  const key = `film:${id}`
  const seen = progress.films[id]
  const finished = key in progress.finished
  const inToday = progress.today?.cards.some((c) => c.kind === 'film' && c.id === id) ?? false
  const ticked = progress.today?.done.includes(key) ?? false
  const resumeAt = seen && seen.position < film.seconds - 30 ? seen.position : 0
  const external = `https://www.youtube.com/watch?v=${film.videoId}${resumeAt ? `&t=${Math.floor(resumeAt)}s` : ''}`
  const markFinished = () => update((p, day) => finish(p, { kind: 'film', id }, day))

  return (
    <article className="page">
      <PageTop label={runtime(film.seconds)} />
      <p className="from">
        Documentary <span>from {film.channel}</span>
      </p>
      <h1>{film.title}</h1>
      <p className="hook">{film.hook}</p>

      {!film.embeddable || blocked ? (
        <div className="player-note">
          <p>The channel only lets this one play on YouTube itself. Come back here when you've finished it.</p>
          <a className="main" href={external} target="_blank" rel="noreferrer">
            Watch on YouTube
          </a>
        </div>
      ) : ended ? (
        // The player is taken away at the end, so YouTube's suggestions never get to show.
        <div className="player-note">
          <p>That's the end of the film.</p>
          <button className="plain" onClick={() => setEnded(false)}>Show the player again</button>
        </div>
      ) : (
        <FilmPlayer
          film={film}
          startAt={resumeAt}
          onProgress={(position, played) => update((p, day) => recordWatching(p, film, position, played, day))}
          onEnded={() => {
            setEnded(true)
            update((p, day) => ((p.films[id]?.watched ?? 0) >= film.seconds * ENOUGH ? finish(p, { kind: 'film', id }, day) : p))
          }}
          onBlocked={() => setBlocked(true)}
        />
      )}

      {seen && !finished && (
        <p className="resume">
          <progress max={film.seconds} value={seen.position} aria-label="How far into the film you are" />
          Saved at {clock(seen.position)} of {clock(film.seconds)}
        </p>
      )}
      {film.countries < 200 && !finished && (
        <p className="caveat">This film is only available in some countries. If it won't play, swap it for another.</p>
      )}

      {finished ? (
        <>
          <NewMoment moment={film.moment} />
          <Quiz itemKey={key} questions={film.quiz} />
        </>
      ) : (
        <div className="film-actions">
          {inToday && (
            <p>
              {ticked
                ? "Today's part is done. Keep watching or stop here; your place is saved."
                : `No need to watch it all at once. ${FILM_BITE_SECONDS / 60} minutes counts for today, and your place is saved.`}
            </p>
          )}
          {inToday && !ticked && (
            <button className="plain" onClick={() => { update((p) => tickCard(p, key)); location.hash = '#/' }}>
              Leave it for another day
            </button>
          )}
          <button className="plain" onClick={markFinished}>I've finished it, +{POINTS.film} points</button>
        </div>
      )}
      <a className="done-link" href="#/">Back to today's cards</a>
      <Sources links={film.sources}>
        <p>The quiz covers checked facts about the subject, so it may ask something the film only touches on.</p>
      </Sources>
    </article>
  )
}
