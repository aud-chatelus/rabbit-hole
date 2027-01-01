// Compares documentaries.json with what YouTube says today.
//   npm.cmd run check:videos                 check every film in the list
//   npm.cmd run check:videos -- VIDEO_ID     show the facts about a video you want to add
import { loadContent } from './load-content.mjs'
import { lookupAll } from './youtube.mjs'

const wanted = process.argv.slice(2)
if (wanted.length) {
  for (const { id, info, error } of await lookupAll(wanted)) {
    console.log(error ? `${id}: ${error}` : JSON.stringify({ ...info, description: info.description.slice(0, 300) }, null, 2))
  }
} else {
  const { films } = loadContent()
  const results = await lookupAll(films.map((f) => f.videoId))
  let wrong = 0
  let unknown = 0
  results.forEach(({ info, error }, i) => {
    const f = films[i]
    if (error) {
      unknown++
      console.log(`?  ${f.title}: could not check (${error})`)
      return
    }
    const issues = []
    if (!info.playable) issues.push('no longer plays')
    if (info.channelId !== f.channelId) issues.push(`is on another channel: ${info.channel}`)
    if (Math.abs(info.seconds - f.seconds) > 2) issues.push(`runs ${info.seconds} seconds, not ${f.seconds}`)
    if (info.embeddable !== f.embeddable) issues.push(`embeddable is now ${info.embeddable}`)
    if (info.countries !== null && Math.abs(info.countries - f.countries) > 10) issues.push(`available in ${info.countries} countries, not ${f.countries}`)
    if (issues.length) wrong++
    console.log(`${issues.length ? 'X' : 'ok'} ${f.title}${issues.length ? `: ${issues.join('; ')}` : ''}`)
  })
  console.log(`\n${films.length - wrong - unknown} fine, ${wrong} changed, ${unknown} could not be checked.`)
  if (wrong || unknown) process.exitCode = 1
}
