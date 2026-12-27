// Makes the light copies of videos that the site plays where they are shown small, and turns GIFs into
// silent videos. Run it after adding media: `npm run media:light`. Needs ffmpeg.
//
// - videos/light/<name>.mp4   1280 wide; clips on Play 720 on their short side
// - videos/light/<name>.gif.mp4 and images/light/<name>.gif.webp   a GIF as a video, and its still
//
// Quality comes first (user, 2026-12-25): the copies are near lossless, keep the frame rate, and play
// only where they have a pixel for every pixel of the screen (`lightEnough()` in homepage.js).
// Pictures and upright films are always the original.
//
// The originals are never changed. What was made is listed in src/data/light-media.json, which goes
// into git, as the online build has no media of its own. Copies that are up to date are left alone.
// Files that exist only online are read from MEDIA_COPY, a local copy of the R2 bucket, if it is set.
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { PLAY } from '../src/data/play.js'
import { PROJECTS } from '../src/data/projects.js'

const run = promisify(execFile)
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const places = [root, process.env.MEDIA_COPY].filter(Boolean)
const listFile = path.join(root, 'src/data/light-media.json')
const list = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : {}

const wanted = new Set()
for (const project of PROJECTS) for (const { src } of project.images) if (src) wanted.add(src)
for (const { id } of PLAY) if (id) wanted.add(`videos/play/${id}.mp4`)

const find = src => places.map(place => path.join(place, src)).find(file => fs.existsSync(file))
const output = src => path.join(root, src)
const fresh = (file, source) => fs.existsSync(file) && fs.statSync(file).size > 0 && fs.statSync(file).mtimeMs >= fs.statSync(source).mtimeMs

async function shape(file) {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'json', file])
  const { width, height, r_frame_rate: rate } = JSON.parse(stdout).streams[0]
  const [frames, seconds] = rate.split('/').map(Number)
  return { width, height, rate: frames / seconds }
}

// Written under another name first, so a stopped run never leaves half a file.
async function make(file, options) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const part = file.replace(/(\.\w+)$/, '.part$1')
  await run('ffmpeg', ['-v', 'error', '-y', ...options, part])
  fs.renameSync(part, file)
}

const colours = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
// A keyframe every two seconds or less, and the index at the front, so it starts and rewinds at once.
const h264 = (crf, rate) => ['-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-profile:v', 'high', '-pix_fmt', 'yuv420p',
  '-g', String(Math.round(rate * 2)), '-threads', '3', ...colours, '-movflags', '+faststart']

async function light(src) {
  const source = find(src)
  if (!source) return console.warn('not found, skipped:', src), undefined
  const kind = path.extname(src).toLowerCase()
  const inner = src.replace(/^(videos|images)\//, '')
  if (kind === '.gif') {
    const video = `videos/light/${inner}.mp4`, still = `images/light/${inner}.webp`
    const { width, height, rate } = await shape(source)
    // Twice the size, as video keeps colour at half the resolution: this way none of the GIF's is lost.
    if (!fresh(output(video), source)) {
      await make(output(video), ['-i', source, '-an', '-vf', 'scale=iw*2:ih*2:flags=lanczos+accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-tune', 'animation', ...h264(22, rate)])
    }
    if (!fresh(output(still), source)) {
      await make(output(still), ['-i', output(video), '-frames:v', '1', '-vf', 'scale=in_color_matrix=bt709:in_range=tv,format=bgra', '-c:v', 'libwebp', '-quality', '95'])
    }
    return { video, still, width, height }
  }
  if (kind !== '.mp4') return
  const { width, height, rate } = await shape(source)
  const play = src.startsWith('videos/play/')
  const fourThirds = width >= 1400 && width < 1664 && width / height < 1.5
  if (play ? Math.min(width, height) < 1000 : width < 1664 && !fourThirds) return
  const small = play || fourThirds ? Math.round(width * 720 / Math.min(width, height) / 2) * 2 : 1280
  if (list[src]?.original) return { original: true }
  const file = `videos/light/${inner}`
  if (!fresh(output(file), source)) {
    const sound = play ? ['-an'] : ['-map', '0:a:0?', '-c:a', 'copy']
    await make(output(file), ['-i', source, '-map', '0:v:0', ...sound, '-vf', `scale=${small}:-2:flags=lanczos`, ...h264(16, rate)])
  }
  // Some originals are so light already that a copy saves nothing: those play as they are.
  if (fs.statSync(output(file)).size > fs.statSync(source).size * 1.1) {
    fs.rmSync(output(file))
    return { original: true }
  }
  return { small: file, width: small }
}

const queue = [...wanted].sort()
const made = {}
let failed = 0
const before = { size: 0 }, after = { size: 0 }
await Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) {
    const src = queue.shift()
    try {
      const entry = await light(src)
      if (!entry) { if (!find(src) && list[src]) made[src] = list[src]; continue }
      made[src] = entry
      if (entry.original) continue
      before.size += fs.statSync(find(src)).size
      after.size += fs.statSync(output(entry.video ?? entry.small)).size
    } catch (error) {
      failed += 1
      console.error('failed:', src, error.stderr || error.message)
    }
  }
}))
fs.writeFileSync(listFile, JSON.stringify(Object.fromEntries(Object.entries(made).sort(([a], [b]) => a < b ? -1 : 1)), null, 1) + '\n')
const mb = ({ size }) => (size / 1e6).toFixed(1) + ' MB'
console.log(`${Object.values(made).filter(entry => !entry.original).length} light copies: ${mb(before)} -> ${mb(after)}${failed ? `, ${failed} failed` : ''}`)
if (failed) process.exitCode = 1
