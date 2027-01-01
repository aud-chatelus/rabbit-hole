// The small part of YouTube's IFrame Player API that the app uses.
// https://developers.google.com/youtube/iframe_api_reference

export interface Player {
  getCurrentTime(): number
  getPlayerState(): number
  destroy(): void
}

interface YouTubeApi {
  Player: new (
    el: HTMLElement,
    options: {
      host: string
      videoId: string
      width: string
      height: string
      playerVars: Record<string, string | number>
      events: {
        onReady(e: { target: Player }): void
        onStateChange(e: { data: number; target: Player }): void
        onError(e: { data: number }): void
      }
    },
  ) => Player
}

declare global {
  interface Window {
    YT?: YouTubeApi
    onYouTubeIframeAPIReady?: () => void
  }
}

export const ENDED = 0
export const PLAYING = 1

let loading: Promise<YouTubeApi> | null = null

export function loadYouTube(): Promise<YouTubeApi> {
  loading ??= new Promise<YouTubeApi>((resolve, reject) => {
    const script = document.createElement('script')
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!)
    script.onerror = () => {
      loading = null
      script.remove()
      reject(new Error('YouTube could not be reached'))
    }
    script.src = 'https://www.youtube.com/iframe_api'
    document.head.append(script)
  })
  return loading
}
