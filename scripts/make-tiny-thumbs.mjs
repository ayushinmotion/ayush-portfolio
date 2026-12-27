// Tiny copies of the pictures that show first on Work, Play, Me and each project, built into the page: a
// card or tile shows its own until the real picture has arrived, rather than blinking grey on a reload.
// Run it after changing a thumbnail, a Play clip, a photo on Me or the top of a project; anything without a tiny copy
// is grey for that moment.
//   MEDIA_COPY="<folder with images/ and videos/>" node scripts/make-tiny-thumbs.mjs
import { execFile } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { promisify } from 'node:util'
import { PROJECTS } from '../src/data/projects.js'
import { PLAY } from '../src/data/play.js'
import { ME } from '../src/data/me.js'

const run = promisify(execFile)
const copies = JSON.parse(readFileSync('src/data/light-media.json', 'utf8'))
const roots = ['.', process.env.MEDIA_COPY].filter(Boolean)

const wanted = new Map() // file: width in pixels
const add = (file, width) => file && wanted.set(file, Math.max(width, wanted.get(file) ?? 0))
// A video without a still gives its first frame.
const picture = item => copies[item.src]?.still ?? item.poster ?? item.src
for (const project of PROJECTS) {
  add(project.thumb ?? project.coverImage.poster, 64)
  // As many as ProjectTiles.astro gives one.
  for (const item of project.images.flatMap(item => item.row ?? item).filter(item => item.src).slice(0, 12)) add(picture(item), 24)
}
for (const clip of PLAY) add(clip.image ?? copies[`videos/play/${clip.id}.mp4`]?.still ?? `images/play/${clip.id}.webp`, 24)
for (const { id, still } of ME) add(`images/me/${still ?? id}.webp`, 24)
const showreel = PROJECTS.find(project => project.slug === 'showreel-2025')
add(copies[showreel.images.find(image => image.type === 'video')?.src]?.still ?? showreel.coverImage.poster, 24)

const tiny = {}
const waiting = [...wanted]
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let next; (next = waiting.shift());) {
    const [name, width] = next
    const file = roots.map(root => path.join(root, name)).find(existsSync)
    if (!file) {
      console.warn('not found:', name)
      continue
    }
    const { stdout } = await run('ffmpeg', ['-v', 'error', '-i', file, '-frames:v', '1', '-vf', `scale=${width}:-1:flags=area`,
      '-c:v', 'libwebp', '-quality', '50', '-f', 'webp', '-'], { encoding: 'buffer' })
    tiny[name] = 'data:image/webp;base64,' + stdout.toString('base64')
  }
}))
const sorted = Object.fromEntries(Object.entries(tiny).sort(([a], [b]) => (a < b ? -1 : 1)))
writeFileSync('src/data/tiny-thumbs.js', '// Made by scripts/make-tiny-thumbs.mjs.\nexport const TINY_THUMBS = ' + JSON.stringify(sorted, null, 2) + '\n')
console.log(Object.keys(tiny).length, 'tiny pictures,', Math.round(JSON.stringify(tiny).length / 1024), 'KB in all')
