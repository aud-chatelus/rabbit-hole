import { useState } from 'react'
import { POINTS, recordQuiz } from '../core/progress.ts'
import { shuffled } from '../core/text.ts'
import type { Question } from '../core/types.ts'
import { useProgress } from '../useProgress.ts'

/** One question at a time, with the reason shown after each answer. */
export function Quiz({ itemKey, questions }: { itemKey: string; questions: Question[] }) {
  const { progress, update } = useProgress()
  const best = progress.quizzes[itemKey]
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const [chosen, setChosen] = useState<string | null>(null)
  const [right, setRight] = useState(0)

  if (!open) {
    return (
      <section className="quiz">
        <h2>{best === undefined ? 'Three quick questions' : at ? `${right} out of ${questions.length}` : `Your best: ${best} out of ${questions.length}`}</h2>
        <p>
          {best === undefined
            ? `${POINTS.quizAnswer} points for each right answer. Wrong answers cost nothing.`
            : best === questions.length
              ? 'Every point is yours.'
              : 'Another go can only add points.'}
        </p>
        <button
          className="main"
          onClick={() => {
            setAt(0)
            setRight(0)
            setChosen(null)
            setOpen(true)
          }}
        >
          {best === undefined ? 'Take the quiz' : 'Try again'}
        </button>
      </section>
    )
  }

  const question = questions[at]
  const last = at === questions.length - 1
  return (
    <section className="quiz">
      <p className="count">
        Question {at + 1} of {questions.length}
      </p>
      <h2>{question.q}</h2>
      <Options options={shuffled([question.right, ...question.wrong], question.q)} right={question.right} chosen={chosen} onChoose={(o) => {
        setChosen(o)
        if (o === question.right) setRight(right + 1)
      }} />
      {chosen && (
        <div role="status">
          <p>
            <strong>{chosen === question.right ? 'Right.' : 'Not quite.'}</strong> {question.why}
          </p>
          <button
            className="main"
            onClick={() => {
              if (last) {
                update((p) => recordQuiz(p, itemKey, right))
                setOpen(false)
              } else {
                setAt(at + 1)
                setChosen(null)
              }
            }}
          >
            {last ? 'See your score' : 'Next question'}
          </button>
        </div>
      )}
    </section>
  )
}

export function Options({ options, right, chosen, onChoose }: { options: string[]; right: string; chosen: string | null; onChoose: (o: string) => void }) {
  return (
    <div className="options">
      {options.map((o) => (
        <button
          key={o}
          disabled={chosen !== null}
          className={chosen === null ? '' : o === right ? 'right' : o === chosen ? 'wrong' : 'faded'}
          onClick={() => onChoose(o)}
        >
          {o}
          {chosen !== null && o === right && <span className="mark"> Right answer</span>}
          {chosen === o && o !== right && <span className="mark"> Your answer</span>}
        </button>
      ))}
    </div>
  )
}
