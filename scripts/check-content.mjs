// Checks that every content file has the right shape. Run with: npm.cmd run check
import { lessonMinutes } from '../src/core/text.ts'
import { loadContent } from './load-content.mjs'

const problems = []
const ids = new Set()
const { books, films, curiosities } = loadContent()

const isText = (x) => typeof x === 'string' && x.trim().length > 0

function checker(where) {
  const bad = (message) => problems.push(`${where}: ${message}`)
  return {
    bad,
    text: (o, ...names) => names.forEach((n) => isText(o?.[n]) || bad(`"${n}" is missing or empty`)),
    paragraphs: (o, ...names) => names.forEach((n) => (Array.isArray(o[n]) && o[n].length > 0 && o[n].every(isText)) || bad(`"${n}" must be a list of paragraphs`)),
    id(o) {
      if (!/^[a-z0-9-]+$/.test(o.id ?? '')) bad('"id" must use only a-z, 0-9 and -')
      else if (ids.has(o.id)) bad(`the id "${o.id}" is used twice`)
      ids.add(o.id)
    },
    question(q, label) {
      if (!isText(q?.q) || !isText(q?.right)) return bad(`${label} needs "q" and "right"`)
      if (!Array.isArray(q.wrong) || q.wrong.length < 2 || !q.wrong.every(isText)) return bad(`${label} needs at least two "wrong" answers`)
      if (new Set([q.right, ...q.wrong]).size !== q.wrong.length + 1) bad(`${label} has the same answer twice`)
    },
    quiz(quiz) {
      if (!Array.isArray(quiz) || quiz.length !== 3) return bad('the quiz needs exactly 3 questions')
      quiz.forEach((q, i) => {
        this.question(q, `question ${i + 1}`)
        if (!isText(q.why)) bad(`question ${i + 1} needs a "why"`)
      })
    },
    moment(m) {
      if (!Number.isInteger(m?.year) || m.year === 0) bad('the timeline moment needs a whole-number "year" (negative for BCE)')
      if (m?.year < -10000 && !isText(m.when)) bad('very old moments need "when", e.g. "about 40 million years ago"')
      this.text(m, 'title', 'text')
    },
    sources(list) {
      if (!Array.isArray(list) || list.length === 0) return bad('"sources" needs at least one link')
      list.forEach((s) => (isText(s) && s.startsWith('https://') && URL.canParse(s)) || bad(`"${s}" is not an https link`))
    },
  }
}

for (const b of books) {
  const c = checker(`books/${b.file}`)
  c.id(b)
  c.text(b, 'title', 'author', 'about')
  if (!Number.isInteger(b.year)) c.bad('"year" is missing')
  if ('extra' in b && b.extra !== true) c.bad('"extra" must be true, or left out')
  if (!Array.isArray(b.lessons) || b.lessons.length < 5 || b.lessons.length > 10) {
    c.bad(`has ${b.lessons?.length ?? 0} lessons; it should have 5 to 10`)
  }
  for (const l of b.lessons ?? []) {
    const k = checker(`books/${b.file}, lesson "${l.id}"`)
    k.id(l)
    k.text(l, 'title', 'try')
    k.paragraphs(l, 'idea', 'example')
    k.quiz(l.quiz)
    k.sources(l.sources)
    if (l.moment) k.moment(l.moment)
    if ('caveat' in l) k.text(l, 'caveat')
    if (Array.isArray(l.idea) && Array.isArray(l.example) && Array.isArray(l.quiz)) {
      const minutes = lessonMinutes(l)
      if (minutes < 3 || minutes > 5) k.bad(`takes ${minutes.toFixed(1)} minutes; aim for 3 to 5`)
    }
  }
}

const videoIds = new Set()
for (const f of films) {
  const c = checker(`documentaries.json, "${f.id}"`)
  c.id(f)
  c.text(f, 'title', 'channel', 'channelId', 'hook')
  if (!/^[\w-]{11}$/.test(f.videoId ?? '')) c.bad('"videoId" must be the 11 characters after v= in the YouTube address')
  if (videoIds.has(f.videoId)) c.bad('this video is listed twice')
  videoIds.add(f.videoId)
  if (!(f.seconds >= 20 * 60)) c.bad('"seconds" must be at least 1200: full-length films only')
  if (typeof f.embeddable !== 'boolean') c.bad('"embeddable" must be true or false')
  if (!Number.isInteger(f.countries)) c.bad('"countries" is missing')
  if (!/^\d{4}-\d\d-\d\d$/.test(f.checked ?? '')) c.bad('"checked" must be the date the video was checked')
  c.quiz(f.quiz)
  c.moment(f.moment)
  c.sources(f.sources)
}

for (const x of curiosities) {
  const c = checker(`curiosities.json, "${x.id}"`)
  c.id(x)
  c.text(x, 'title')
  c.paragraphs(x, 'story')
  c.question(x.guess, 'the guess')
  c.moment(x.moment)
  c.sources(x.sources)
}

const lessons = books.reduce((n, b) => n + (b.lessons?.length ?? 0), 0)
console.log(`${books.length} books, ${lessons} lessons, ${films.length} documentaries, ${curiosities.length} curiosities.`)
if (problems.length) {
  console.error(`\n${problems.length} to fix:\n${problems.map((p) => `  ${p}`).join('\n')}`)
  process.exit(1)
}
console.log('Content check passed.')
