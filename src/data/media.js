import fs from 'node:fs'
import path from 'node:path'
import lightMedia from './light-media.json'
import phoneClips from './phone-clips.json'
import phonePhotos from './phone-photos.json'
import { TINY_THUMBS } from './tiny-thumbs.js'

const mediaBase = (import.meta.env.PUBLIC_MEDIA_URL || '').replace(/\/$/, '')

// Full address of a file in videos/ or images/. While developing, a file kept in this folder comes
// from here, so new media shows before it is uploaded to R2. Production always uses R2.
export function mediaSrc(src) {
  if (!src) return ''
  if (/^(https?:)?\/\//.test(src) || src.startsWith('/')) return src
  if (import.meta.env.DEV && fs.existsSync(path.resolve(src))) return `/${src}`
  return mediaBase ? `${mediaBase}/${src}` : `/${src}`
}

// The light copies made by scripts/make-light-media.mjs (`npm run media:light`).
const copies = /** @type {Record<string, any>} */ (lightMedia)

// A GIF plays as a silent video: a fraction of the size, and it can be paused off screen.
export const isGif = src => Boolean(copies[src]?.video)

// A picture's tiny copy, or that of a video's still, as a style: shown until the real one arrives.
export function tinyStyle(src, poster) {
  const tiny = /** @type {Record<string, string>} */ (TINY_THUMBS)[copies[src]?.still ?? poster ?? src]
  return tiny && `--tiny: url(${tiny})`
}

// The addresses of a photo that has a smaller copy for phones (`npm run media:phone`), as a srcset. The widths only
// say which is which: with PHONE_SIZES, phones take the copy and anything wider the original. A browser too
// old for AVIF gets the original after all: revivePicture() in homepage.js.
export function phoneSet(src) {
  return phonePhotos.includes(src) ? `${mediaSrc(src.replace(/^images\/(.*)\.\w+$/, 'images/phone/$1.avif'))} 1080w, ${mediaSrc(src)} 1920w` : undefined
}
export const PHONE_SIZES = '(max-width: 699px) 340px, 1920px'

// The copies for phones of a clip on Play (`npm run media:phone-clips`), smallest first, each with its width in pixels.
export function phoneClip(src) {
  const copies = /** @type {Record<string, any>} */ (phoneClips)[src]
  return copies && { 'data-phone': copies.map(({ file, width }) => `${mediaSrc(file)} ${width}w`).join(', ') }
}

// A video's addresses. homepage.js picks the light one where it has every pixel the screen can
// show, and loads neither the video nor its still before it is near.
export function videoMedia(src, poster) {
  const { video, still, small, width } = copies[src] ?? {}
  const picture = still ?? poster
  return {
    'data-src': mediaSrc(video ?? src),
    'data-small': small && mediaSrc(small),
    'data-small-width': small && width,
    'data-poster': picture ? mediaSrc(picture) : undefined,
  }
}
