import { useState } from 'react'
import { parseProgress } from '../core/store.ts'
import { useProgress } from '../useProgress.ts'

export function Help() {
  const { progress, update } = useProgress()
  const [note, setNote] = useState('')
  const address = location.origin + location.pathname

  const copy = async (text: string, said: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setNote(said)
    } catch {
      setNote('Copying was blocked by the browser.')
    }
  }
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
      <h1>Set up your iPhone</h1>

      <h2>Open this instead of a social app</h2>
      <p>Your iPhone can jump here each time you open an app you'd rather not.</p>
      <ol>
        <li>Open the <b>Shortcuts</b> app and tap <b>Automation</b>, then the <b>+</b>.</li>
        <li>Choose <b>App</b>. Pick your social apps, and keep <b>Is Opened</b> ticked.</li>
        <li>Choose <b>Run Immediately</b> so it doesn't ask first, then tap <b>Next</b>.</li>
        <li>Add the <b>Open URLs</b> action and paste this app's address into it. Tap <b>Done</b>.</li>
      </ol>
      <button className="plain" onClick={() => copy(address, 'Address copied.')}>Copy the address</button>
      <p>You can still go back to the social app afterwards. The point is the pause.</p>

      <h2>When you've been in an app too long</h2>
      <ol>
        <li>Open <b>Settings</b>, then <b>Screen Time</b>, then <b>App Limits</b>.</li>
        <li>Tap <b>Add Limit</b>, pick <b>Social</b> or single apps, and set a time such as 15 minutes.</li>
        <li>Turn on <b>Block at End of Limit</b>. That option needs a Screen Time passcode.</li>
      </ol>

      <h2>Use one front door</h2>
      <p>
        Links from Shortcuts open in Safari. If you also add this app to your home screen, the iPhone can treat the two as
        separate apps, each with its own points. Pick one and stick with it. With the automation above, that means Safari.
      </p>
      <p>
        On recent iPhones, people report that an address starting with <b>webapp://</b> instead of <b>https://</b> opens the
        home screen version. It's worth a try if you prefer the icon, but Apple doesn't promise it.
      </p>

      <h2>Keep your progress safe</h2>
      <p>Progress lives on this device only. Safari can clear it if you don't open this app for about a week of Safari use, so save a backup now and then.</p>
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
