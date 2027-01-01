// Reads the facts about a YouTube video from its public watch page.
// Kept deliberately slow (two at a time, with pauses): YouTube starts refusing if hurried.

const HEADERS = { 'accept-language': 'en-US,en;q=0.9', cookie: 'SOCS=CAI' }

/** Cuts the JSON object assigned to `name` out of a page's HTML. */
function extractJson(html, name) {
  const at = html.indexOf(name + ' = ')
  if (at < 0) return null
  const start = html.indexOf('{', at)
  let depth = 0
  let inString = false
  let escaped = false
  for (let i = start; i < html.length; i++) {
    const c = html[i]
    if (inString) {
      if (escaped) escaped = false
      else if (c === '\\') escaped = true
      else if (c === '"') inString = false
    } else if (c === '"') inString = true
    else if (c === '{') depth++
    else if (c === '}' && --depth === 0) return JSON.parse(html.slice(start, i + 1))
  }
  return null
}

export async function lookupVideo(id) {
  const res = await fetch(`https://www.youtube.com/watch?v=${id}`, {
    headers: HEADERS,
    signal: AbortSignal.timeout(15000),
  })
  const player = extractJson(await res.text(), 'ytInitialPlayerResponse')
  const v = player?.videoDetails
  if (!v) throw new Error(`no video details (HTTP ${res.status}, ${player?.playabilityStatus?.reason ?? 'unknown reason'})`)
  const m = player.microformat?.playerMicroformatRenderer
  return {
    id: v.videoId,
    title: v.title,
    channel: v.author,
    channelId: v.channelId,
    seconds: Number(v.lengthSeconds),
    playable: player.playabilityStatus?.status === 'OK',
    embeddable: player.playabilityStatus?.playableInEmbed === true,
    // YouTube lists about 249 countries when a video is available everywhere.
    countries: m?.availableCountries?.length ?? null,
    description: v.shortDescription ?? '',
  }
}

/** Looks up many videos, two at a time. Each result is { id, info } or { id, error }. */
export async function lookupAll(ids) {
  const results = new Map()
  const queue = [...ids]
  const worker = async () => {
    while (queue.length) {
      const id = queue.shift()
      try {
        results.set(id, { id, info: await lookupVideo(id) })
      } catch (e) {
        results.set(id, { id, error: e.cause?.message ?? e.message })
      }
      await new Promise((r) => setTimeout(r, 600))
    }
  }
  await Promise.all([worker(), worker()])
  return ids.map((id) => results.get(id))
}
