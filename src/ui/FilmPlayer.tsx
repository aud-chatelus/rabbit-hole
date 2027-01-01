import { useEffect, useRef, useState } from 'react'
import type { Film } from '../core/types.ts'
import { ENDED, PLAYING, loadYouTube, type Player } from './youtube.ts'

interface Props {
  film: Film
  startAt: number
  /** Called every few seconds of play, and on pause, with the seconds played since last time. */
  onProgress(position: number, played: number): void
  onEnded(): void
  /** The owner has blocked embedding, or the video is gone. */
  onBlocked(): void
}

const SAVE_EVERY = 5

export function FilmPlayer({ film, startAt, onProgress, onEnded, onBlocked }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [offline, setOffline] = useState(false)
  const calls = useRef({ onProgress, onEnded, onBlocked })
  useEffect(() => {
    calls.current = { onProgress, onEnded, onBlocked }
  })
  // Only where the film was when the page opened matters; later saves must not restart it.
  const start = useRef(startAt)

  useEffect(() => {
    let player: Player | null = null
    let ready = false
    let closed = false
    let lastPosition: number | null = null
    let unsaved = 0

    const save = () => {
      if (lastPosition === null || unsaved === 0) return
      calls.current.onProgress(lastPosition, unsaved)
      unsaved = 0
    }
    const look = () => {
      if (!player || !ready) return
      if (player.getPlayerState() !== PLAYING) {
        save()
        return
      }
      const position = player.getCurrentTime()
      const moved = lastPosition === null ? 0 : position - lastPosition
      // Ordinary play moves about a second per look (up to 2x speed). Bigger jumps are skipping, not watching.
      if (moved > 0 && moved < 3) unsaved += moved
      lastPosition = position
      if (unsaved >= SAVE_EVERY) save()
    }
    const timer = setInterval(look, 1000)
    window.addEventListener('pagehide', save)
    document.addEventListener('visibilitychange', save)

    loadYouTube().then(
      (YT) => {
        if (closed || !box.current) return
        // The API swaps the element it is given for an iframe, so give it one React doesn't own.
        const mount = document.createElement('div')
        box.current.append(mount)
        player = new YT.Player(mount, {
          host: 'https://www.youtube-nocookie.com',
          videoId: film.videoId,
          width: '100%',
          height: '100%',
          // rel: 0 keeps suggestions to the same channel, the least YouTube allows.
          playerVars: { rel: 0, playsinline: 1, start: Math.floor(start.current), origin: location.origin },
          events: {
            onReady: () => {
              ready = true
            },
            onStateChange: (e) => {
              if (e.data !== ENDED) return
              save()
              calls.current.onEnded()
            },
            // 100: gone or private. 101 and 150: the owner doesn't allow embedding.
            onError: (e) => {
              if ([100, 101, 150].includes(e.data)) calls.current.onBlocked()
            },
          },
        })
      },
      () => !closed && setOffline(true),
    )

    return () => {
      closed = true
      clearInterval(timer)
      window.removeEventListener('pagehide', save)
      document.removeEventListener('visibilitychange', save)
      save()
      if (ready) player?.destroy()
      box.current?.replaceChildren()
    }
  }, [film.videoId])

  if (offline) return <p className="player-note">YouTube could not be reached. Check your connection, then reopen this page.</p>
  return <div className="player" ref={box} />
}
