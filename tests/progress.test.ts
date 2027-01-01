import assert from 'node:assert/strict'
import { test } from 'node:test'
import { POINTS, dayOf, emptyProgress, finish, isDayDone, keyOf, openDay, recordQuiz, recordWatching, swapCard, tickCard } from '../src/core/progress.ts'
import { parseProgress } from '../src/core/store.ts'
import { shuffled } from '../src/core/text.ts'
import type { Content, Progress } from '../src/core/types.ts'

const moment = { year: 1900, title: 't', text: 't' }
const content = {
  books: ['a', 'b', 'c'].map((b) => ({ id: b, title: b, author: '', year: 2000, about: '', lessons: [1, 2].map((n) => ({ id: `${b}${n}`, title: '', idea: [], example: [], try: '', quiz: [], sources: [] })) })),
  films: ['f1', 'f2', 'f3'].map((id) => ({ id, videoId: id, title: id, channel: '', channelId: '', seconds: 3600, embeddable: true, countries: 249, checked: '', hook: '', quiz: [], moment, sources: [] })),
  curiosities: ['c1', 'c2', 'c3', 'c4', 'c5'].map((id) => ({ id, title: id, guess: { q: '', right: '', wrong: [] }, story: [], moment, sources: [] })),
} as Content

const D1 = '2026-01-01'
const D2 = '2026-01-02'
const keys = (p: Progress) => p.today!.cards.map(keyOf)
const finishAll = (p: Progress, day: string) => p.today!.cards.reduce((q, c) => finish(q, c, day), p)

test('a day is five different cards: two lessons from different books, a film, two curiosities', () => {
  const p = openDay(content, emptyProgress(), D1)
  assert.deepEqual(keys(p), ['curiosity:c1', 'lesson:a1', 'film:f1', 'curiosity:c2', 'lesson:b1'])
  assert.equal(openDay(content, p, D1), p)
})

test('finishing all five ends the day once, and the next day brings new cards', () => {
  let p = finishAll(openDay(content, emptyProgress(), D1), D1)
  assert.ok(isDayDone(p))
  const expected = 2 * POINTS.curiosity + 2 * POINTS.lesson + POINTS.film + POINTS.fullDay
  assert.equal(p.points, expected)
  assert.equal(finishAll(p, D1).points, expected)
  p = openDay(content, p, D2)
  assert.deepEqual(keys(p), ['curiosity:c3', 'lesson:c1', 'film:f2', 'curiosity:c4', 'lesson:a2'])
  assert.deepEqual(p.fullDays, [D1])
})

test('missing days costs nothing', () => {
  const p = finishAll(openDay(content, emptyProgress(), D1), D1)
  const later = openDay(content, p, '2026-03-01')
  assert.equal(later.points, p.points)
  assert.deepEqual(later.fullDays, p.fullDays)
})

test('ten minutes of a film ticks the card, and the film returns the next day to resume', () => {
  let p = openDay(content, emptyProgress(), D1)
  p = recordWatching(p, content.films[0], 595, 595, D1)
  assert.ok(!p.today!.done.includes('film:f1'))
  p = recordWatching(p, content.films[0], 601, 6, D1)
  assert.ok(p.today!.done.includes('film:f1'))
  assert.equal(p.points, 0)
  p = openDay(content, p, D2)
  assert.equal(keys(p)[2], 'film:f1')
  p = recordWatching(p, content.films[0], 611, 10, D2)
  assert.equal(p.films.f1.today, 10)
  assert.equal(p.films.f1.watched, 611)
  assert.equal(finish(p, { kind: 'film', id: 'f1' }, D2).points, POINTS.film)
})

test('swapping gives something else of the same kind, and the swapped card comes back last', () => {
  let p = openDay(content, emptyProgress(), D1)
  p = swapCard(content, p, { kind: 'film', id: 'f1' })
  assert.equal(keys(p)[2], 'film:f2')
  p = swapCard(content, p, { kind: 'film', id: 'f2' })
  p = swapCard(content, p, { kind: 'film', id: 'f3' })
  assert.equal(keys(p)[2], 'film:f1')
  p = swapCard(content, p, { kind: 'lesson', id: 'a1' })
  assert.equal(keys(p)[1], 'lesson:c1')
})

test('a switched-off book stops appearing', () => {
  const p = openDay(content, { ...emptyProgress(), booksOff: ['a'] }, D1)
  assert.deepEqual(keys(p).filter((k) => k.startsWith('lesson')), ['lesson:b1', 'lesson:c1'])
})

test('when one kind runs out the day fills up with others, and then it is simply empty', () => {
  let p = emptyProgress()
  const sizes: number[] = []
  for (let d = 1; d <= 5; d++) {
    const day = `2026-01-0${d}`
    p = openDay(content, p, day)
    assert.equal(new Set(keys(p)).size, keys(p).length)
    sizes.push(keys(p).length)
    p = finishAll(p, day)
  }
  assert.deepEqual(sizes, [5, 5, 4, 0, 0])
})

test('a card removed from the content is replaced without losing what was done today', () => {
  let p = openDay(content, emptyProgress(), D1)
  p = finish(p, { kind: 'curiosity', id: 'c1' }, D1)
  const smaller = { ...content, films: content.films.slice(1) }
  p = openDay(smaller, p, D1)
  assert.equal(keys(p).length, 5)
  assert.ok(keys(p).includes('film:f2'))
  assert.deepEqual(p.today!.done, ['curiosity:c1'])
})

test('quiz retries only ever add points', () => {
  let p = recordQuiz(emptyProgress(), 'film:f1', 1)
  assert.equal(p.points, 5)
  p = recordQuiz(p, 'film:f1', 0)
  assert.equal(p.points, 5)
  p = recordQuiz(p, 'film:f1', 3)
  assert.equal(p.points, 15)
  assert.equal(recordQuiz(emptyProgress(), 'film:f1', 0).quizzes['film:f1'], 0)
})

test('ticking a card that is not in today changes nothing', () => {
  const p = openDay(content, emptyProgress(), D1)
  assert.equal(tickCard(p, 'film:f3'), p)
})

test('the day turns over at 4am', () => {
  assert.equal(dayOf(new Date(2026, 0, 2, 3, 59)), '2026-01-01')
  assert.equal(dayOf(new Date(2026, 0, 2, 4, 0)), '2026-01-02')
})

test('backups are checked before they are used', () => {
  const p = openDay(content, emptyProgress(), D1)
  assert.deepEqual(parseProgress(JSON.stringify(p)), p)
  for (const bad of ['', 'hello', 'null', '[]', '{}', '{"version":2}', '{"version":1,"points":"9"}']) assert.equal(parseProgress(bad), null)
})

test('shuffling keeps every option and the same order each time', () => {
  const options = ['a', 'b', 'c', 'd']
  assert.deepEqual(shuffled(options, 'x').sort(), options)
  assert.deepEqual(shuffled(options, 'x'), shuffled(options, 'x'))
  const first = new Set(Array.from({ length: 40 }, (_, i) => shuffled(options, `q${i}`)[0]))
  assert.equal(first.size, 4)
})

test('extra books wait until the others are read, even after swapping', () => {
  const withExtra = { ...content, books: content.books.map((b) => (b.id === 'c' ? b : { ...b, extra: true as const })) }
  const lessons = (p: Progress) => keys(p).filter((k) => k.startsWith('lesson:'))
  let p = openDay(withExtra, emptyProgress(), D1)
  assert.deepEqual(lessons(p), ['lesson:c1', 'lesson:a1'])
  p = openDay(withExtra, swapCard(withExtra, p, { kind: 'lesson', id: 'c1' }), D2)
  assert.equal(lessons(p)[0], 'lesson:c1')
  p = openDay(withExtra, finishAll(p, D2), '2026-01-03')
  assert.equal(lessons(p)[0], 'lesson:c2')
})
