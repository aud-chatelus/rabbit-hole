import { useEffect, useState } from 'react'
import { ProgressContext, useProgressState } from './useProgress.ts'
import { Today } from './ui/Today.tsx'
import { LessonPage } from './ui/LessonPage.tsx'
import { FilmPage } from './ui/FilmPage.tsx'
import { CuriosityPage } from './ui/CuriosityPage.tsx'
import { Timeline } from './ui/Timeline.tsx'
import { Library } from './ui/Library.tsx'
import { Help } from './ui/Help.tsx'

/** The address after "#", e.g. ["lesson", "longitude-1"]. */
function useRoute(): [string, string] {
  const read = () => location.hash.replace(/^#\/?/, '')
  const [path, setPath] = useState(read)
  useEffect(() => {
    const onChange = () => {
      setPath(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  const [page = '', id = ''] = path.split('/')
  return [page, decodeURIComponent(id)]
}

const TABS = [
  ['', 'Today'],
  ['timeline', 'Timeline'],
  ['library', 'Library'],
  ['help', 'Setup'],
]

export function App() {
  const state = useProgressState()
  const [page, id] = useRoute()
  const reading = ['lesson', 'film', 'curiosity'].includes(page)

  return (
    <ProgressContext value={state}>
      {state.saveFailed && (
        <p className="alert" role="alert">
          Your progress could not be saved on this device. Private browsing or full storage can cause this.
        </p>
      )}
      <main key={`${page}/${id}`}>
        {page === 'lesson' ? <LessonPage id={id} />
          : page === 'film' ? <FilmPage id={id} />
          : page === 'curiosity' ? <CuriosityPage id={id} />
          : page === 'timeline' ? <Timeline />
          : page === 'library' ? <Library />
          : page === 'help' ? <Help />
          : <Today />}
      </main>
      {!reading && (
        <nav className="tabs" aria-label="Main">
          {TABS.map(([to, label]) => (
            <a key={to} href={`#/${to}`} aria-current={page === to ? 'page' : undefined}>
              {label}
            </a>
          ))}
        </nav>
      )}
    </ProgressContext>
  )
}
