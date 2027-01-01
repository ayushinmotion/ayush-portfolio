// Draws the favicons: the logo's gradient disc, as at rest (--brand-gradient in homepage.css). Run it after
// changing the gradient: node scripts/make-favicons.mjs
import fs from 'node:fs'
import sharp from 'sharp'

const css = fs.readFileSync('public/css/homepage.css', 'utf8')
const colour = name => css.match(new RegExp(`--brand-${name}: #(\\w{6})`))[1].match(/../g).map(part => parseInt(part, 16))
const stops = [[0, colour('teal')], [90, colour('white')], [181.731, colour('red')], [271.731, colour('yellow')], [360, colour('teal')]]

function colourAt(angle) {
  const next = Math.max(1, stops.findIndex(([at]) => at >= angle))
  const [[from, a], [to, b]] = [stops[next - 1], stops[next]]
  return a.map((value, i) => value + (b[i] - value) * (angle - from) / (to - from))
}

/** A disc `width` wide in the middle of a square `size` wide, clear around it or on `background`. */
async function disc(size, width = size, background) {
  // Drawn 8 times larger, for smooth edges.
  const big = Math.min(size * 8, 2048)
  const pixels = Buffer.alloc(big * big * 4)
  for (let y = 0; y < big; y++) for (let x = 0; x < big; x++) {
    const [dx, dy] = [x + .5 - big / 2, y + .5 - big / 2]
    if (Math.hypot(dx, dy) > big / 2 * width / size) continue
    const angle = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360
    pixels.set([...colourAt(angle).map(Math.round), 255], (y * big + x) * 4)
  }
  const small = await sharp(pixels, { raw: { width: big, height: big, channels: 4 } }).resize(size, size).png().toBuffer()
  return background ? sharp(small).flatten({ background }).png().toBuffer() : small
}

/** An .ico file is a list of PNGs. */
function ico(sizes, pictures) {
  const head = Buffer.alloc(6 + 16 * sizes.length)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(sizes.length, 4)
  let start = head.length
  sizes.forEach((size, i) => {
    const at = 6 + 16 * i
    head.writeUInt8(size, at)
    head.writeUInt8(size, at + 1)
    head.writeUInt16LE(1, at + 4)
    head.writeUInt16LE(32, at + 6)
    head.writeUInt32LE(pictures[i].length, at + 8)
    head.writeUInt32LE(start, at + 12)
    start += pictures[i].length
  })
  return Buffer.concat([head, ...pictures])
}

const sizes = [16, 32, 48]
fs.writeFileSync('public/favicon.ico', ico(sizes, await Promise.all(sizes.map(size => disc(size)))))
fs.writeFileSync('public/favicon-32x32.png', await disc(32))
fs.writeFileSync('public/favicon-48x48.png', await disc(48))
fs.writeFileSync('public/favicon.png', await disc(192))
// Phones put this on the home screen and fill clear parts with black or white, so it stands on the site's own black.
fs.writeFileSync('public/apple-touch-icon.png', await disc(180, 124, '#1a1a1a'))
