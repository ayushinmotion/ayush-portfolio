// Cuts the previews that play when a project on Work is hovered: a fast montage of its best scenes, about
// half a second each (user, 2026-12-26). `node scripts/make-previews.mjs [slug ...]`. Needs ffmpeg.
//
// Writes videos/previews/<name>.mp4, silent, 1600 x 900. The names are in src/data/previews.js. R2 never
// replaces a file, so once a preview is online, a changed one needs a new name there.
// Files that exist only online are read from MEDIA_COPY, a local copy of the R2 bucket, if it is set.
//
// A shot: [file, start, seconds, { z, x, y }]. It fills the frame. z enlarges it, x and y say which part
// stays in the middle, from 0 to 1. Only scenes from the project's videos and GIFs, never still pictures (user).
// The first shot of each is longer, as the thumbnail is still fading out over it.
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { PREVIEWS } from '../src/data/previews.js'

const run = promisify(execFile)
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const places = [root, process.env.MEDIA_COPY].filter(Boolean)
const width = 1600, height = 900

const showreel = 'videos/showreel-2025/showreel-2025.mp4'
const dropbox = 'videos/dropbox/dropbox-reel.mp4'
const space = 'videos/space/space-video.mp4'
const berger = 'videos/berger-paints/'
const karan = 'videos/karan-showreel/karan-showreel.mp4'
const trisecure = 'videos/trisecure/'
const livsain = 'videos/livsain/'
const m11 = 'videos/m11-studio/'
const logo = 'videos/logo-animations/'
const reel = 'videos/animated-reels/'

const SHOTS = {
  'showreel-2025': [
    [showreel, 3.9, .8], [showreel, 4.78, .5], [showreel, 5.38, .7], [showreel, 6.25, .7], [showreel, 9.56, .5], [showreel, 10.75, .8],
    [showreel, 13.3, .65], [showreel, 15.9, .7], [showreel, 17.6, .5], [showreel, 19.65, .5], [showreel, 23.8, .55], [showreel, 28.75, .8],
  ],
  dropbox: [
    [dropbox, 7.05, 1.15], [dropbox, 5.08, .55], [dropbox, 8.28, .75], [dropbox, 9.17, .55], [dropbox, 10.42, .55], [dropbox, 12.9, .8],
    [dropbox, 14.9, .7], [dropbox, 17.92, .55], [dropbox, 18.54, .6], [dropbox, 20.7, .6], [dropbox, 22, .7],
  ],
  space: [
    [space, 19.9, 1], [space, 4.79, .5], [space, 22.5, .7], [space, 11.75, .65], [space, 25.7, .7], [space, 16.75, .6, { z: 1.6 }],
    [space, 27, .6], [space, 28.9, .6], [space, 32.8, .8], [space, 34.9, .6],
  ],
  'berger-paints': [
    [berger + 'bucket-2.mp4', .15, .9], [berger + 'logo-animation.mp4', .1, .6, { z: 1.15 }], [berger + 'bucket-4.mp4', .2, .7],
    [berger + '04.mp4', 25.6, .7], [berger + 'bucket-5.mp4', 0, .7], [berger + '04.mp4', 34.79, .7], [berger + 'bucket-1.mp4', .2, .7],
    [berger + '04.mp4', 41.32, .6], [berger + 'bucket-3.mp4', .25, .7], [berger + '04.mp4', 44.79, .7], [berger + '04.mp4', 46.66, .8],
  ],
  'animated-reels': [
    [reel + '02-ideas-sound.mp4', 6.3, .9], [reel + '07-money-balance.mp4', 4.5, .7], [reel + '02-ideas-sound.mp4', 15.9, .7],
    [reel + '05-originality.mp4', 13.4, .6], [reel + '02-ideas-sound.mp4', 25.5, .55, { y: .46 }], [reel + '06-validation.mp4', 19.5, .6],
    [reel + '02-ideas-sound.mp4', 31.2, .7, { y: .32 }], [reel + '01-burnout.mp4', 18.7, .6, { y: .4 }],
    [reel + '05-originality.mp4', 19.6, .8], [reel + '02-ideas-sound.mp4', 44.5, .7, { y: .4 }],
  ],
  'karan-showreel': [
    [karan, 8.12, .9], [karan, 2.5, .55], [karan, 3.12, .5], [karan, 5, .48], [karan, 6.2, .6], [karan, 20.55, .5, { z: 1.5 }],
    [karan, 21.15, .8], [karan, 10.58, .7], [karan, 23.1, .55], [karan, 27.75, .5], [karan, 29.58, .42], [karan, 30.04, .46], [karan, 30.54, .46],
  ],
  adrush: [
    ['videos/adrush/animated-poster.mp4', 3.9, .9, { z: 1.7, y: .4 }], [logo + 'adrush-logo-animation.mp4', .5, .8, { z: 1.7 }],
    ['videos/adrush/posts.mp4', 8.1, .7, { z: 1.5 }], ['videos/adrush/street-poster.mp4', .3, .7, { z: 1.4, y: .42 }],
    ['videos/adrush/animated-poster.mp4', 5.95, .7, { z: 1.7, y: .5 }], ['videos/adrush/stories.mp4', 1, .7, { z: 1.4 }],
    ['videos/adrush/posts.mp4', 9.5, .7, { z: 1.5 }], ['videos/adrush/bus-stop.mp4', 3.1, .7, { z: 1.3, x: .36, y: .5 }],
    ['videos/adrush/typeface.mp4', 1.6, .6], ['videos/adrush/posts.mp4', 12.3, .7, { z: 1.5 }],
  ],
  trisecure: [
    [trisecure + 'film-hq.mp4', 13.6, .9], [trisecure + 'logo-animation-hq.mp4', .3, .7, { z: 2 }], [trisecure + 'film-hq.mp4', 9.2, .6],
    [trisecure + 'brand-attributes-hq.mp4', .5, .8, { z: 1.2 }], [trisecure + 'film-hq.mp4', 17.52, .55, { z: 1.3 }],
    [trisecure + 'film-hq.mp4', 11.1, .7], [trisecure + 'film-hq.mp4', 18.6, .7], [trisecure + 'film-hq.mp4', 17.04, .42],
    [trisecure + 'logo-animation-hq.mp4', 2.1, .8, { z: 1.7 }],
  ],
  livsain: [
    [livsain + 'livsain-film.mp4', 8.87, .9], [livsain + 'livsain-film.mp4', 16.9, .7], [livsain + 'logo-colours.mp4', .35, .7, { z: 1.7 }],
    [livsain + 'livsain-film.mp4', 14.85, .6], [livsain + 'livsain-film.mp4', 18.2, .6], [livsain + 'livsain-film.mp4', 28.04, .44],
    [livsain + 'livsain-film.mp4', 29.29, .5], [livsain + 'livsain-film.mp4', 25.21, .55], [livsain + 'livsain-film.mp4', 27.25, .6],
    [livsain + 'livsain-film.mp4', 31.21, .5], [livsain + 'livsain-film.mp4', 12, .7, { z: 1.4 }],
  ],
  'm11-studio': [
    [m11 + 'film.mp4', 6.75, .75], [m11 + 'logo-grid.mp4', 2.4, .7], [m11 + 'pattern.mp4', .2, .7, { z: 1.9, x: .27 }],
    [m11 + 'street-poster.mp4', 1.2, .7, { z: 1.4, y: .42 }], [m11 + 'logo-colours.mp4', .5, .7], [m11 + 'posts.mp4', 1.1, .6, { z: 1.4, y: .47 }],
    [m11 + 'typeface.mp4', 5.8, .7], [m11 + 'stories.mp4', 1.5, .6, { z: 1.4 }], [m11 + 'station.mp4', 2, .6, { z: 1.4, y: .44 }],
    [logo + 'm11-studio-logo-animation.mp4', 1.1, .9, { z: 2.4 }],
  ],
  // From the first three rows of its page, a glimpse of each.
  'logo-animations': [
    [logo + 'ping-logo-animation.mp4', 1.8, .9], [logo + 'silks-logo-animation-mp4.mp4', 1, .6, { z: 1.7 }], [logo + 'adrush-logo-animation.mp4', .5, .7, { z: 1.8 }],
    [logo + 'clickup-logo-animation.mp4', 1.7, .6, { z: 2 }], [logo + 'kyp-fifa-logo-only.mp4', 1, .7, { z: 1.15 }], [logo + 'adobe-logo-animation.mp4', .15, .6],
    [logo + 'sparked-logo-animation.mp4', 1.8, .5, { z: 2 }], [livsain + 'logo-colours.mp4', .35, .6, { z: 1.8 }],
    [logo + 'voiceflow-logo-animation.mp4', 1, .6, { z: 2 }], [logo + 'safehouse-logo-animation.mp4', 2, .6, { z: 2 }],
  ],
}

const find = src => {
  const file = places.map(place => path.join(place, src)).find(file => fs.existsSync(file))
  if (!file) throw new Error('not found: ' + src)
  return file
}

async function cut(slug) {
  const file = path.join(root, PREVIEWS[slug])
  // Berger's buckets were made at 30 frames a second, the others at 24.
  const rate = slug === 'berger-paints' ? 30 : 24
  const inputs = [], chains = []
  SHOTS[slug].forEach(([src, start, seconds, { z = 1, x = .5, y = .5 } = {}], index) => {
    const frames = Math.round(seconds * rate)
    inputs.push('-ss', String(start), '-t', String(seconds + .3), '-i', find(src))
    // The largest 16:9 piece of the shot, divided by z.
    const crop = `crop='min(iw,ih*16/9)/${z}':'min(ih,iw*9/16)/${z}':'min(max(iw*${x}-ow/2,0),iw-ow)':'min(max(ih*${y}-oh/2,0),ih-oh)'`
    const shape = `fps=${rate},${crop},scale=${width}:${height}:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt709:in_range=tv:out_range=tv`
    chains.push(`[${index}:v]${shape},format=yuv420p,setsar=1,tpad=stop_mode=clone:stop_duration=1,trim=end_frame=${frames},setpts=N/${rate}/TB[s${index}]`)
  })
  const joined = SHOTS[slug].map((_, index) => `[s${index}]`).join('') + `concat=n=${SHOTS[slug].length}[out]`
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const part = file.replace(/(\.\w+)$/, '.part$1')
  await run('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', [...chains, joined].join(';'), '-map', '[out]', '-an', '-r', String(rate),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', String(rate * 2), '-threads', '4',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', part])
  fs.renameSync(part, file)
  const total = SHOTS[slug].reduce((sum, [, , seconds]) => sum + seconds, 0)
  console.log(`${PREVIEWS[slug]}: ${SHOTS[slug].length} scenes, ${total.toFixed(1)}s, ${(fs.statSync(file).size / 1e6).toFixed(1)} MB`)
}

const asked = process.argv.slice(2)
const queue = asked.length ? asked : Object.keys(SHOTS)
await Promise.all(Array.from({ length: Math.max(1, Math.min(4, Math.floor(os.cpus().length / 4))) }, async () => {
  while (queue.length) {
    const slug = queue.shift()
    try { await cut(slug) } catch (error) {
      process.exitCode = 1
      console.error('failed:', slug, error.stderr || error.message)
    }
  }
}))
