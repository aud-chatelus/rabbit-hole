import { content } from '../content.ts'
import { POINTS, findLesson, finish } from '../core/progress.ts'
import { useProgress } from '../useProgress.ts'
import { NewMoment, NotFound, PageTop, Sources } from './parts.tsx'
import { Quiz } from './Quiz.tsx'

export function LessonPage({ id }: { id: string }) {
  const { progress, update } = useProgress()
  const found = findLesson(content, id)
  if (!found) return <NotFound />
  const { book, lesson, index } = found
  const key = `lesson:${id}`
  const finished = key in progress.finished

  return (
    <article className="page">
      <PageTop label={`${index + 1} of ${book.lessons.length}`} />
      <p className="from">
        {book.title} <span>by {book.author}</span>
      </p>
      <h1>{lesson.title}</h1>
      <div className="lead">{lesson.idea.map((t) => <p key={t}>{t}</p>)}</div>
      <section className="example">
        <h2>For example</h2>
        {lesson.example.map((t) => <p key={t}>{t}</p>)}
      </section>
      <section className="try">
        <h2>Try this</h2>
        <p>{lesson.try}</p>
      </section>
      {lesson.caveat && (
        <p className="caveat">
          <strong>Worth knowing:</strong> {lesson.caveat}
        </p>
      )}
      {finished ? (
        <>
          {lesson.moment && <NewMoment moment={lesson.moment} />}
          <Quiz itemKey={key} questions={lesson.quiz} />
          <a className="done-link" href="#/">Back to today's cards</a>
        </>
      ) : (
        <button className="main wide" onClick={() => update((p, day) => finish(p, { kind: 'lesson', id }, day))}>
          Got it, +{POINTS.lesson} points
        </button>
      )}
      <Sources links={lesson.sources}>
        <p>Written in our own words, not copied from the book. If the idea grabs you, the book goes much further.</p>
      </Sources>
    </article>
  )
}
