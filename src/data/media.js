import fs from 'node:fs'
import path from 'node:path'
import lightMedia from './light-media.json'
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
