import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { content } from './content.ts'
import { dayOf, openDay } from './core/progress.ts'
import { deviceStore } from './core/store.ts'
import type { Progress } from './core/types.ts'

export type Update = (change: (p: Progress, day: string) => Progress) => void

interface Api {
  progress: Progress
  update: Update
}

export const ProgressContext = createContext<Api | null>(null)

export function useProgress(): Api {
  const api = useContext(ProgressContext)
  if (!api) throw new Error('useProgress needs ProgressContext')
  return api
}

/** Loads progress, saves every change, and deals a new day's cards when the date rolls over. */
export function useProgressState(): Api & { saveFailed: boolean } {
  const [progress, setProgress] = useState(() => openDay(content, deviceStore.load(), dayOf(new Date())))
  const [saveFailed, setSaveFailed] = useState(false)
  const latest = useRef(progress)

  const update = useCallback<Update>((change) => {
    const day = dayOf(new Date())
    const next = change(openDay(content, latest.current, day), day)
    if (next === latest.current) return
    latest.current = { ...next, updatedAt: Date.now() }
    setProgress(latest.current)
    try {
      deviceStore.save(latest.current)
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }, [])

  useEffect(() => {
    // Coming back to the app the next morning should show the new day.
    const refresh = () => {
      if (document.visibilityState === 'visible') update((p) => p)
    }
    // Another tab may have moved on; take its progress rather than overwrite it.
    const adopt = () => {
      latest.current = openDay(content, deviceStore.load(), dayOf(new Date()))
      setProgress(latest.current)
    }
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('storage', adopt)
    return () => {
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('storage', adopt)
    }
  }, [update])

  return useMemo(() => ({ progress, update, saveFailed }), [progress, update, saveFailed])
}
