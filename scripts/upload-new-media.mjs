// Adds to R2 the media that the new site uses and R2 lacks: `npm run media:upload`, which builds the site
// first, as the pages in dist/ say what is used. Files here that no page uses are not uploaded (user, no
// duplicates or leftovers).
// Nothing online is ever replaced or deleted, as the live site may be using it. A file that is online
// in another size is only listed; give the new one a new name (browsers also keep files for a year).
// Needs `npx wrangler login` once. `--check` only compares.
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
process.chdir(root)
const bucket = process.env.R2_BUCKET || 'ayush-portfolio-media'
const base = (process.env.PUBLIC_MEDIA_URL || /^PUBLIC_MEDIA_URL=["']?([^"'\r\n]*)/m.exec(fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8') : '')?.[1] || '').replace(/\/$/, '')
if (!base) throw new Error('PUBLIC_MEDIA_URL is not set')
const types = { mp4: 'video/mp4', webm: 'video/webm', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif' }

const pages = fs.readdirSync('dist', { recursive: true }).filter(file => file.endsWith('.html')).map(file => fs.readFileSync(path.join('dist', file), 'utf8')).join('\n')
// Also the copies for phones, which are listed in a srcset: "address 1080w, address 1920w".
const single = pages.replace(/"([^"]+ \d+w(?:, [^"]+ \d+w)*)"/g, (_, set) => set.split(', ').map(one => `"${one.replace(/ \d+w$/, '')}"`).join(' '))
const used = new Set([...single.matchAll(/"(?:https?:\/\/[^/"]+)?\/((?:videos|images)\/[^"?]+)"/g)].map(([, key]) => decodeURI(key)))
const files = [...used].filter(key => fs.existsSync(key))

async function each(list, workers, work) {
  const queue = [...list]
  await Promise.all(Array.from({ length: workers }, async () => { while (queue.length) await work(queue.shift()) }))
}

// The public address turns away quick callers for a while (429), which says nothing about the file.
async function look(key) {
  for (let wait = 1000; ; wait *= 2) {
    const reply = await fetch(`${base}/${encodeURI(key)}`, { method: 'HEAD' }).catch(() => ({ status: 0 }))
    if (reply.ok || reply.status === 404) return reply
    if (wait > 32000) throw new Error(`${reply.status} for ${key}`)
    await new Promise(done => setTimeout(done, wait + Math.random() * 500))
  }
}

const missing = [], different = []
await each(files, 6, async key => {
  const reply = await look(key)
  if (reply.status === 404) missing.push(key)
  else if (+reply.headers.get('content-length') !== fs.statSync(key).size) different.push(key)
})
// Used, but not in this folder: it has to be online already.
const lost = []
await each([...used].filter(key => !fs.existsSync(key)), 6, async key => {
  if (!(await look(key)).ok) lost.push(key)
})
for (const key of lost) console.log('  nowhere to be found:', key)
console.log(`${used.size} files used by the site, ${files.length} of them here, ${missing.length} not online yet, ${different.length} online in another size (left alone)`)
for (const key of different) console.log('  differs:', key)
if (process.argv.includes('--check') || !missing.length) process.exit()

const wrangler = path.join(root, 'node_modules/wrangler/bin/wrangler.js')
let done = 0
const failed = []
await each(missing.sort(), 5, async key => {
  const args = [wrangler, 'r2', 'object', 'put', `${bucket}/${key}`, '--file', key, '--remote',
    '--content-type', types[path.extname(key).slice(1).toLowerCase()], '--cache-control', 'public, max-age=31536000, immutable']
  for (let attempt = 1; ; attempt += 1) {
    try {
      await run(process.execPath, args)
      done += 1
      if (done % 25 === 0) console.log(`${done} of ${missing.length}`)
      return
    } catch (error) {
      const reason = `${error.stderr || ''}${error.stdout || ''}` || error.message
      if (/not logged in|authentication|CLOUDFLARE_API_TOKEN/i.test(reason)) { console.error('Sign in first: npx wrangler login'); process.exit(1) }
      if (attempt === 3) { failed.push(key); console.error('failed:', key, reason.slice(0, 200)); return }
    }
  }
})
console.log(`${done} uploaded, ${failed.length} failed`)
if (failed.length) process.exitCode = 1
