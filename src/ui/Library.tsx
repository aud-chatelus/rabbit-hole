import { content } from '../content.ts'
import { clock, runtime } from '../core/text.ts'
import { useProgress } from '../useProgress.ts'

export function Library() {
  const { progress, update } = useProgress()
  const isDone = (key: string) => key in progress.finished
  const toggle = (id: string) =>
    update((p) => ({ ...p, booksOff: p.booksOff.includes(id) ? p.booksOff.filter((b) => b !== id) : [...p.booksOff, id] }))

  return (
    <div className="page library">
      <h1>Library</h1>
      <p>Everything in the app. There's no need to browse: a few of these turn up each day.</p>
      <h2>Books</h2>
      {content.books.map((b) => {
        const read = b.lessons.filter((l) => isDone(`lesson:${l.id}`)).length
        const on = !progress.booksOff.includes(b.id)
        return (
          <details key={b.id} className="book">
            <summary>
              <span className="title">{b.title}</span>
              <span className="detail">
                {b.author}. {read} of {b.lessons.length} read{on ? '' : ', switched off'}
              </span>
            </summary>
            <p>{b.about}</p>
            <ol>
              {b.lessons.map((l) => (
                <li key={l.id}>
                  <a href={`#/lesson/${l.id}`}>{l.title}</a>
                  {isDone(`lesson:${l.id}`) && <span className="tick"> Read</span>}
                </li>
              ))}
            </ol>
            <label className="switch">
              <input type="checkbox" checked={on} onChange={() => toggle(b.id)} /> Include in my daily cards, from tomorrow
            </label>
          </details>
        )
      })}
      <h2>Documentaries</h2>
      <ul className="films">
        {content.films.map((f) => {
          const seen = progress.films[f.id]
          return (
            <li key={f.id}>
              <a href={`#/film/${f.id}`}>{f.title}</a>
              <span className="detail">
                {f.channel}, {isDone(`film:${f.id}`) ? 'finished' : seen ? `${clock(seen.position)} of ${clock(f.seconds)}` : runtime(f.seconds)}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
