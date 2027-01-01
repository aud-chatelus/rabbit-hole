// Draws the app icon (rings going down a hole) as PNG files, with no image library.
import { writeFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'

const RINGS = [[1, '#cfe3e6'], [0.84, '#6f9a55'], [0.69, '#d08a45'], [0.54, '#a8482f'], [0.39, '#5c3030'], [0.24, '#1d1a2b']]
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

function colourAt(x, y) {
  let colour = RINGS[0][1]
  // Each ring sits slightly lower than the last, so it reads as looking down a hole.
  for (const [r, c] of RINGS.slice(1)) {
    if (Math.hypot(x, y - (1 - r) * 0.22) < r) colour = c
  }
  return rgb(colour)
}

function png(size) {
  const raw = Buffer.alloc((size * 3 + 1) * size)
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const sum = [0, 0, 0]
      for (let s = 0; s < 9; s++) {
        const c = colourAt(((px + ((s % 3) + 0.5) / 3) / size) * 2 - 1, ((py + (Math.floor(s / 3) + 0.5) / 3) / size) * 2 - 1)
        c.forEach((v, i) => (sum[i] += v))
      }
      sum.forEach((v, i) => (raw[py * (size * 3 + 1) + 1 + px * 3 + i] = Math.round(v / 9)))
    }
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data])
    const out = Buffer.alloc(body.length + 8)
    out.writeUInt32BE(data.length, 0)
    body.copy(out, 4)
    out.writeUInt32BE(crc32(body), body.length + 4)
    return out
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(size, 0)
  head.writeUInt32BE(size, 4)
  head.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

for (const [name, size] of [['icon-192', 192], ['icon-512', 512], ['apple-touch-icon', 180]]) {
  writeFileSync(new URL(`../public/${name}.png`, import.meta.url), png(size))
}
