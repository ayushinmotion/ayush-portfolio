// Makes the cards on Me from the user's own photos: 16:9 unless they have a shape of their own, at most 1920px wide and
// 1080px tall, which is all a card can show; more only holds up the moves, in images/me/. The place
// and camera details in the photos are left out of the copies, as those go online.
//   node scripts/make-me-photos.mjs "F:/mographman webiste revamp/Me media"
// A changed picture needs a new name once it is on R2. Needs ffmpeg for the clip.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { ME } from '../src/data/me.js'

const from = process.argv[2]
if (!from) throw new Error('Name the folder with the photos')
const out = 'images/me'
fs.mkdirSync(out, { recursive: true })

// `crop`: the part that matters (user: only the necessary part of each photo), as left, top and width in
// shares of the picture; the height follows from 16:9, or from
// the picture's `shape` in src/data/me.js, width over height. `inside`: the part to use of one with a white border.
const photos = {
  'pink-room': { file: 'IMG20250131170149.jpg', crop: [0.128, 0.125, 0.615] },
  suit: { file: '1000337099.jpg', crop: [0, 0, 1] },
  hills: { file: 'IMG_11852.jpg', crop: [0.2, 0.184, 0.551] },
  'blue-green': { file: 'image (1).png', crop: [0, 0, 1] },
  riverside: { file: 'IMG_2241.jpg', crop: [0.077, 0.144, 0.846] },
  flower: { file: 'IMG_20250130_184643042~2.jpg', crop: [0, 0, 1] },
  noodles: { file: 'IMG_20260718_120937972.jpg', crop: [0, 0.157, 1] },
  portrait: { file: 'PXL_20240322_150504488 (1)~4.jpg', crop: [0, 0, 1] },
  // All of the poster but the credits at the bottom (user).
  'crime-master': { file: 'Crime-Master-Motion.jpg', crop: [0, 0, 1] },
  workshop: { file: "Design for Today's Generation - 0849 (1)~4.jpg", crop: [.005, .185, .47] },
  'cold-coffee': { file: 'IMG_20250131_190339581.jpg', crop: [0, 0.165, 1] },
  'playing-field': { file: 'playing-field.jpg', crop: [.1925, .351, .5335] },
  'beach-shells': { file: 'beach-shells.jpg', crop: [0, 0, 1] },
  motorbike: { file: 'motorbike.jpg', crop: [0, 0, 1] },
  window: { file: '1000336785.jpg', crop: [0, 0, 1] },
  rooftop: { file: 'yeh_lo_dusara.jpg', crop: [0.103, 0.205, 0.744] },
  balcony: { file: 'futur.jpg', crop: [0.291, 0.019, 0.709], inside: { left: 160, top: 160, width: 1594, height: 756 } },
  street: { file: 'IMG_20260718_170335722~3.jpg', crop: [0.01, 0.388, 0.73] },
  shoes: { file: 'IMG_20260718_124442959~2.jpg', crop: [0.127, 0.29, 0.854] },
  mist: { file: '1766914450484~2.jpg.jpeg', crop: [0.141, 0.11, 0.641] },
  night: { file: '1763486429777~2.jpg', crop: [0.15, 0.388, 0.85] },
}

for (const [name, { file, crop, inside }] of Object.entries(photos)) {
  const source = path.join(from, file)
  const upright = await sharp(source).rotate().toBuffer({ resolveWithObject: true })
  const area = inside ?? { left: 0, top: 0, width: upright.info.width, height: upright.info.height }
  const [x, y, share] = crop
  const shape = ME.find(({ id }) => id === name).shape ?? 16 / 9
  const width = Math.min(Math.round(area.width * share), Math.floor(area.height * shape))
  const height = Math.round(width / shape)
  const left = area.left + Math.min(area.width - width, Math.round(area.width * x))
  const top = area.top + Math.min(area.height - height, Math.round(area.height * y))
  const made = await sharp(source).rotate().extract({ left, top, width, height })
    .resize({ width: 1920, height: 1080, fit: 'inside', withoutEnlargement: true }).webp({ quality: 88, smartSubsample: true }).toFile(`${out}/${name}.webp`)
  console.log(name, made.width + 'x' + made.height, Math.round(made.size / 1024) + ' KB')
}

// The clip is a drawing on a white page, so the page is made wider instead of cutting it. As a moving
// picture, the slices of a bent card can show it like any photo. Its compression makes the still parts
// flicker a little; they are held still, so each frame holds only what moves. After a pause the browser has to
// work through the frames, and with all of it in each that held up the move to Me for a tenth of a second.
const clip = path.join(from, '6ac5e5f1c17bd6d7ef2c0f6a6043084b.mp4')
const [wide, tall] = [680, 382]
const frames = execFileSync('ffmpeg', ['-v', 'error', '-i', clip, '-vf', `format=rgb24,crop=536:382:2:2,pad=${wide}:${tall}:(ow-iw)/2:0:color=0xFDFDFD`,
  '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 2 ** 30 })
const frameSize = wide * tall * 3
// The page itself is one even white, or what moves would leave a faint trail on it.
for (let at = 0; at < frames.length; at += 3) {
  if (Math.min(frames[at], frames[at + 1], frames[at + 2]) > 215) frames.fill(0xFD, at, at + 3)
}
for (let at = frameSize; at < frames.length; at += 3) {
  const before = at - frameSize
  const change = Math.max(Math.abs(frames[at] - frames[before]), Math.abs(frames[at + 1] - frames[before + 1]), Math.abs(frames[at + 2] - frames[before + 2]))
  if (change < 40) frames.copy(frames, at, before, before + 3)
}
const raw = ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${wide}x${tall}`, '-r', '10', '-i', '-', '-vf', 'scale=960:540:flags=lanczos']
execFileSync('ffmpeg', ['-v', 'error', '-y', ...raw, '-c:v', 'libwebp_anim', '-quality', '85', '-loop', '0', `${out}/animation.webp`], { input: frames })
execFileSync('ffmpeg', ['-v', 'error', '-y', ...raw, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '88', `${out}/animation-still.webp`], { input: frames.subarray(0, frameSize) })
for (const name of ['animation', 'animation-still']) console.log(name, Math.round(fs.statSync(`${out}/${name}.webp`).size / 1024) + ' KB')
