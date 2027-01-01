import type { Book, Content, Curiosity, Film } from './core/types.ts'
import curiosities from '../content/curiosities.json'
import films from '../content/documentaries.json'

// Every file in content/books is picked up by itself: to add a book, add a file.
const books = Object.values(import.meta.glob<Book>('../content/books/*.json', { eager: true, import: 'default' }))

export const content: Content = {
  books,
  films: films as Film[],
  curiosities: curiosities as Curiosity[],
}
