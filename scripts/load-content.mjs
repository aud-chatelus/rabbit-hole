import { readFileSync, readdirSync } from 'node:fs'

const root = new URL('../content/', import.meta.url)

function read(name) {
  try {
    return JSON.parse(readFileSync(new URL(name, root), 'utf8'))
  } catch (e) {
    console.error(`content/${name} can't be read: ${e.message}`)
    process.exit(1)
  }
}

export const loadContent = () => ({
  books: readdirSync(new URL('books/', root)).filter((f) => f.endsWith('.json')).sort().map((f) => ({ file: f, ...read(`books/${f}`) })),
  films: read('documentaries.json'),
  curiosities: read('curiosities.json'),
})
