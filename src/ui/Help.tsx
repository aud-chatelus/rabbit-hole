import { useState } from 'react'
import { parseProgress } from '../core/store.ts'
import { useProgress } from '../useProgress.ts'

export function Help() {
  const { progress, update } = useProgress()
  const [note, setNote] = useState('')

  const restore = async (file: File | undefined) => {
    if (!file) return
    const saved = parseProgress(await file.text())
    if (!saved) {
      setNote("That file isn't a Rabbit Hole backup. Nothing was changed.")
      return
    }
    if (!confirm(`Replace the progress here (${progress.points} points) with the backup (${saved.points} points)?`)) return
    update(() => saved)
    setNote('Backup restored.')
  }
  const backup = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(progress)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'rabbit-hole-backup.json'
    a.click()
    URL.revokeObjectURL(url)
    setNote('Backup saved.')
  }

  return (
    <div className="page help">
      <h1>Setup</h1>

      <h2>Put it on your home screen</h2>
      <ol>
        <li>Open this page in <b>Safari</b> and tap <b>Share</b>.</li>
        <li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li>
        <li>From then on, open Rabbit Hole from its icon.</li>
      </ol>
      <p>
        The icon and Safari can each keep their own points, so pick one and stick with it. If you've already earned points
        in Safari, save a backup below and restore it in the home screen app.
      </p>

      <h2>Keep your progress safe</h2>
      <p>Progress lives on this device only. If you use the app in Safari, it can be cleared when you haven't opened it for about a week of Safari use. Save a backup now and then.</p>
      <div className="row">
        <button className="plain" onClick={backup}>Save a backup</button>
        <label className="plain">
          Restore a backup
          <input type="file" accept="application/json,.json" onChange={(e) => { restore(e.target.files?.[0]); e.target.value = '' }} />
        </label>
      </div>
      <p role="status" className="quiet">{note}</p>
    </div>
  )
}
