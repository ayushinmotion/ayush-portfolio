// @ts-check
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sitemap from '@astrojs/sitemap'
import { defineConfig } from 'astro/config'

const root = path.dirname(fileURLToPath(import.meta.url))

/** Serve local videos/images during `astro dev` without shipping them in the Vercel build. */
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
          const stream = fs.createReadStream(file)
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
          stream.pipe(res)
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
