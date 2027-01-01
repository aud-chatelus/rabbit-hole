import { useState } from 'react'
import { content } from '../content.ts'
import { finish } from '../core/progress.ts'
import { shuffled } from '../core/text.ts'
import { useProgress } from '../useProgress.ts'
import { NewMoment, NotFound, PageTop, Sources } from './parts.tsx'
import { Options } from './Quiz.tsx'

export function CuriosityPage({ id }: { id: string }) {
  const { progress, update } = useProgress()
  const item = content.curiosities.find((c) => c.id === id)
  const [chosen, setChosen] = useState<string | null>(null)
  if (!item) return <NotFound />
  const { guess } = item
  const finished = `curiosity:${id}` in progress.finished
  const answer = chosen ?? (finished ? guess.right : null)

  return (
    <article className="page">
      <PageTop label="Curiosity" />
      <h1>{item.title}</h1>
      <h2 className="ask">{guess.q}</h2>
      <Options options={shuffled([guess.right, ...guess.wrong], guess.q)} right={guess.right} chosen={answer} onChoose={(o) => {
        setChosen(o)
        update((p, day) => finish(p, { kind: 'curiosity', id }, day))
      }} />
      {answer === null ? (
        <p className="quiet">Take a guess. A wrong one earns the same points.</p>
      ) : (
        <div role="status">
          {item.story.map((t) => <p key={t}>{t}</p>)}
          <NewMoment moment={item.moment} />
          <a className="done-link" href="#/">Back to today's cards</a>
          <Sources links={item.sources} />
        </div>
      )}
    </article>
  )
}
