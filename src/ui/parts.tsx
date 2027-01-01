import type { ReactNode } from 'react'
import type { Moment } from '../core/types.ts'
import { yearLabel } from '../core/text.ts'

export function PageTop({ label }: { label: string }) {
  return (
    <header className="page-top">
      <a href="#/" className="back">
        Back to today
      </a>
      <span>{label}</span>
    </header>
  )
}

export function NotFound() {
  return (
    <article className="page">
      <PageTop label="" />
      <h1>That isn't here any more</h1>
      <p>It may have been renamed or removed. Today's cards are still waiting.</p>
    </article>
  )
}

export function NewMoment({ moment }: { moment: Moment }) {
  return (
    <p className="new-moment">
      <strong>{moment.when ?? yearLabel(moment.year)}</strong> is on <a href="#/timeline">your timeline</a>: {moment.title}
    </p>
  )
}

export function Sources({ links, children }: { links: string[]; children?: ReactNode }) {
  return (
    <details className="sources">
      <summary>Where this comes from</summary>
      {children}
      <ul>
        {links.map((s) => (
          <li key={s}>
            <a href={s} target="_blank" rel="noreferrer">
              {decodeURIComponent(s.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')).replaceAll('_', ' ')}
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}
