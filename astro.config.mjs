// @ts-check
import fs from 'node:fs'
import path from 'node:path'
import { pipeline } from 'node:stream'
import { fileURLToPath } from 'node:url'
import sitemap from '@astrojs/sitemap'
import { defineConfig } from 'astro/config'

const root = path.dirname(fileURLToPath(import.meta.url))

/**
 * Serve local videos/images during `astro dev` without shipping them in the Vercel build.
 * Answers range requests, as R2 does: without them a browser can't rewind a video or pick up a
 * dropped one, and clips on Play froze.
 */
function localMediaPlugin() {
  const mounts = {
    '/videos': path.join(root, 'videos'),
    '/images': path.join(root, 'images'),
  }

  return {
    name: 'local-media',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split('?')[0] || ''
        for (const [prefix, dir] of Object.entries(mounts)) {
          if (!url.startsWith(prefix + '/') && url !== prefix) continue
          const rel = decodeURIComponent(url.slice(prefix.length))
          const file = path.normalize(path.join(dir, rel))
          if (!file.startsWith(dir) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
            res.statusCode = 404
            res.end('Not found')
            return
          }
          const ext = path.extname(file).toLowerCase()
          const types = {
            '.mp4': 'video/mp4',
            '.webm': 'video/webm',
            '.gif': 'image/gif',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.png': 'image/png',
            '.svg': 'image/svg+xml',
            '.webp': 'image/webp',
          }
          res.setHeader('Content-Type', types[ext] || 'application/octet-stream')
          res.setHeader('Cache-Control', 'no-cache')
          res.setHeader('Accept-Ranges', 'bytes')
          const { size } = fs.statSync(file)
          let start = 0
          let end = size - 1
          const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '') || []
          if (from || to) {
            // "bytes=-500" is the last 500 bytes.
            if (from) [start, end] = [Number(from), to ? Math.min(Number(to), end) : end]
            else start = Math.max(0, size - Number(to))
            if (start > end) {
              res.statusCode = 416
              res.setHeader('Content-Range', `bytes */${size}`)
              res.end()
              return
            }
            res.statusCode = 206
            res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`)
          }
          res.setHeader('Content-Length', end - start + 1)
          if (req.method === 'HEAD' || !size) {
            res.end()
            return
          }
          // Closes the file too when the browser hangs up part-way, which videos do often.
          pipeline(fs.createReadStream(file, { start, end }), res, () => {})
          return
        }
        next()
      })
    },
  }
}

export default defineConfig({
  devToolbar: { enabled: false },
  site: 'https://www.mographman.com',
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap()],
  vite: {
    plugins: [localMediaPlugin()],
  },
})
