// Lighter copies of the clips on Play for phones: `npm run media:phone-clips`. Run it after adding a clip. Needs
// ffmpeg with libvmaf. Files that exist only online are read from MEDIA_COPY, as in make-light-media.mjs.
//
// Two sizes, 480 and 720 on the short side, as phones show the clips 300 to 725 pixels tall. Each is
// compressed only as far as it still looks the same (user: no loss of quality): VMAF, which rates
// each frame against the original from 0 to 100, has to be 96 or more overall and 90 or more on all but the worst twentieth.
// VMAF doesn't see colour: at 30 the edges of flat colours frayed while it said 98. So never above 24, and
// colour gets six steps more quality than brightness.
// The originals are never changed. What was made is listed in src/data/phone-clips.json, which goes into git,
// as the online build has no media of its own. Copies that are up to date are left alone.
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { promisify } from 'node:util'
import { PLAY } from '../src/data/play.js'
import { PROJECTS } from '../src/data/projects.js'

const run = promisify(execFile)
const listFile = 'src/data/phone-clips.json'
const known = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : {}
const light = JSON.parse(fs.readFileSync('src/data/light-media.json', 'utf8'))
const find = src => ['.', process.env.MEDIA_COPY].filter(Boolean).map(place => path.join(place, src)).find(file => fs.existsSync(file))
const showreel = PROJECTS.find(project => project.slug === 'showreel-2025').images.find(image => image.type === 'video').src
const wanted = [showreel, ...PLAY.filter(clip => !clip.image).map(clip => `videos/play/${clip.id}.mp4`)]
const sizes = [480, 720]

async function rate(file, source, filter) {
  const log = path.basename(file) + '.json'
  const same = 'settb=AVTB,setpts=PTS-STARTPTS'
  await run('ffmpeg', ['-v', 'error', '-i', path.resolve(file), '-i', path.resolve(source), '-lavfi',
    `[0:v]${same}[a];[1:v]${filter},${same}[b];[a][b]libvmaf=n_threads=2:n_subsample=2:log_fmt=json:log_path=${log}`, '-f', 'null', '-'], { cwd: path.dirname(file), maxBuffer: 2 ** 26 })
  const logFile = path.join(path.dirname(file), log)
  const frames = JSON.parse(fs.readFileSync(logFile, 'utf8')).frames.map(frame => frame.metrics.vmaf).sort((a, b) => a - b)
  fs.rmSync(logFile)
  return { all: frames.length / frames.reduce((sum, value) => sum + 1 / (value + 1), 0) - 1, low: frames[Math.floor(frames.length / 20)] }
}

async function make(src) {
  const source = find(src)
  if (!source) return console.warn('not found, skipped:', src), known[src]
  const { stdout } = await run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'json', source])
  const { width, height, r_frame_rate } = JSON.parse(stdout).streams[0]
  const [count, seconds] = r_frame_rate.split('/').map(Number)
  const short = Math.min(width, height)
  // What a phone would load otherwise.
  const now = fs.statSync(find(light[src]?.small ?? src) ?? source).size
  const copies = [], report = []
  for (const size of sizes) {
    const full = size >= short
    if (full && size !== 720) continue
    const file = `videos/phone/${size}/${path.basename(src)}`
    const wide = full ? width : Math.round(width * size / short / 2) * 2, tall = full ? height : Math.round(height * size / short / 2) * 2
    // As many pixels as the original: no other file has more, whatever the screen.
    const entry = { file, width: full ? 9999 : wide }
    const before = known[src]?.find(copy => copy.file === file)
    if (before && fs.existsSync(file) && fs.statSync(file).mtimeMs >= fs.statSync(source).mtimeMs) { copies.push(before); continue }
    fs.mkdirSync(path.dirname(file), { recursive: true })
    const part = file.replace(/\.mp4$/, '.part.mp4')
    const filter = `scale=${wide}:${tall}:flags=lanczos,format=yuv420p`
    let score, quality
    for (quality of [24, 22, 20, 18]) {
      await run('ffmpeg', ['-v', 'error', '-y', '-i', source, '-map', '0:v:0', '-an', '-vf', filter, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(quality), '-profile:v', 'high', '-x264-params', 'chroma-qp-offset=-6',
        '-g', String(Math.round(count / seconds * 2)), '-threads', '3', '-movflags', '+faststart', part])
      score = await rate(part, source, filter)
      if (score.all >= 96 && score.low >= 90) break
    }
    const made = fs.statSync(part).size
    const good = score.all >= 96 && score.low >= 90 && made < now * .85
    report.push(`${size}: ${Math.round(made / 1024)} KB, crf ${quality}, ${score.all.toFixed(1)}/${score.low.toFixed(1)}${good ? '' : ' not used'}`)
    if (good) { fs.renameSync(part, file); copies.push(entry) } else fs.rmSync(part)
  }
  if (report.length) console.log(path.basename(src), Math.round(now / 1024), 'KB >', report.join(' | '))
  return copies.length ? copies : undefined
}

const queue = [...wanted], made = {}
await Promise.all(Array.from({ length: 3 }, async () => {
  while (queue.length) {
    const src = queue.shift()
    try { made[src] = await make(src) } catch (error) { console.error('failed:', src, String(error.stderr || error.message).slice(-400)); process.exitCode = 1 }
  }
}))
fs.writeFileSync(listFile, JSON.stringify(Object.fromEntries(Object.entries(made).filter(([, copies]) => copies).sort(([a], [b]) => a < b ? -1 : 1)), null, 1) + '\n')
const size = file => fs.statSync(file).size / 1e6
const sum = pick => wanted.reduce((total, src) => total + size(pick(src)), 0).toFixed(1)
console.log('MB in all, now:', sum(src => find(light[src]?.small ?? src)), ...sizes.map(tier => `phones up to ${tier}: ${sum(src => made[src]?.find(copy => copy.width === 9999 || copy.file.includes(`/${tier}/`))?.file ?? find(light[src]?.small ?? src))}`))
