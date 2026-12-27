// Smaller copies of the photos on Work and Me for phones, which showed them at less than half their size and
// still loaded all of them: `npm run media:phone`. Run it after changing a thumbnail or a photo on Me.
//
// A copy has a pixel for every pixel of a phone's screen, so it looks the same there (user: no loss of quality).
// Anything wider than a phone gets the original. The originals are never changed. What was made
// is listed in src/data/phone-photos.json, which goes into git, as the online build has no media of its own.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { ME } from '../src/data/me.js'
import { HOME_PROJECTS, PROJECTS } from '../src/data/projects.js'

const listFile = 'src/data/phone-photos.json'
const wanted = [
  // A card on Work is 78% of the screen wide, at most about 1006 pixels.
  ...HOME_PROJECTS.map(slug => PROJECTS.find(project => project.slug === slug)).map(project => [project.thumb ?? project.coverImage.poster, 1080, 608]),
  // One on Me is smaller.
  ...ME.filter(({ still }) => !still).map(({ id }) => [`images/me/${id}.webp`, 960, 540]),
]
// Fine grain counts against a picture though it can't be told apart: these were compared by eye (2026-12-28).
const settled = { 'images/home-posters/showreel-2025-thumb-close.webp': 85 }
const list = {}
let before = 0, after = 0
async function make([src, width, height]) {
  // Another quality is another name, as browsers keep a file for a year.
  const file = src.replace(/^images\/(.*)\.\w+$/, `images/phone/$1${settled[src] ? '-q' + settled[src] : ''}.avif`)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const size = fs.statSync(src).size
  // As a phone shows it, made from the original and from the copy, compared in decibels; from about 40 the eye sees no
  // difference. AVIF, as WebP keeps only half the detail in colour, which showed in strong ones.
  const { width: wide, height: tall } = await sharp(src).metadata()
  const share = Math.min(width / wide, height / tall) * .8
  const box = { width: Math.round(wide * share), height: Math.round(tall * share), fit: 'fill' }
  const shown = picture => sharp(picture).removeAlpha().resize(box).raw().toBuffer()
  const original = await shown(src)
  let made, near = 0
  for (const quality of settled[src] ? [settled[src]] : [60, 70, 78, 85, 90, 95]) {
    if (near >= 40) break
    const tried = await sharp(src).resize({ width, height, fit: 'inside', withoutEnlargement: true, kernel: 'lanczos3' })
      .avif({ quality, chromaSubsampling: '4:4:4', effort: 5 }).toBuffer()
    const copy = await shown(tried)
    let error = 0
    for (let at = 0; at < copy.length; at += 1) error += (original[at] - copy[at]) ** 2
    const found = 10 * Math.log10(255 ** 2 / (error / copy.length))
    if (found > near) [made, near] = [tried, found]
  }
  const worth = (settled[src] || near >= 38) && made.length < size * .8
  console.log(path.basename(src).padEnd(50), Math.round(size / 1024), '>', Math.round(made.length / 1024), 'KB,', near.toFixed(1), 'dB', worth ? '' : 'original kept')
  if (!worth) { fs.rmSync(file, { force: true }); before += size; after += size; return }
  fs.writeFileSync(file, made)
  list[src] = file
  before += size
  after += made.length
}
// The moving one on Me, frame for frame. Its film is only 540 wide, so it keeps its size.
async function makeMoving(src) {
  const file = src.replace(/^images\//, 'images/phone/')
  const made = await sharp(src, { animated: true }).webp({ quality: 75, effort: 6, smartSubsample: true, minSize: true }).toBuffer()
  const [size, one, two] = [fs.statSync(src).size, await sharp(src, { animated: true }).metadata(), await sharp(made, { animated: true }).metadata()]
  if (one.pages !== two.pages || one.delay.join() !== two.delay.join()) throw new Error(`${src}: frames or timing changed`)
  console.log(path.basename(src).padEnd(50), Math.round(size / 1024), '>', Math.round(made.length / 1024), 'KB,', two.pages, 'frames')
  before += size
  after += Math.min(size, made.length)
  if (made.length > size * .8) return
  fs.writeFileSync(file, made)
  list[src] = file
}
for (const { id, still } of ME) if (still) await makeMoving(`images/me/${id}.webp`)
const queue = [...wanted]
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await make(queue.shift()) }))
fs.writeFileSync(listFile, JSON.stringify(Object.fromEntries(Object.entries(list).sort(([a], [b]) => a < b ? -1 : 1)), null, 2) + '\n')
console.log(Object.keys(list).length, 'copies;', Math.round(before / 1024), '>', Math.round(after / 1024), 'KB in all')
