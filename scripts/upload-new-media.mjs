// Brings R2 up to date with videos/ and images/ by adding what is missing there: `npm run media:upload`.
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
const types = { mp4: 'video/mp4', webm: 'video/webm', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' }

const files = ['videos', 'images'].flatMap(folder => fs.readdirSync(folder, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && types[path.extname(entry.name).slice(1).toLowerCase()] && !/^\._|\.part\./.test(entry.name))
  .map(entry => path.join(entry.parentPath, entry.name).replaceAll('\\', '/')))

async function each(list, workers, work) {
  const queue = [...list]
  await Promise.all(Array.from({ length: workers }, async () => { while (queue.length) await work(queue.shift()) }))
}

const missing = [], different = []
await each(files, 16, async key => {
  const reply = await fetch(`${base}/${encodeURI(key)}`, { method: 'HEAD' })
  if (reply.status === 404) missing.push(key)
  else if (!reply.ok) throw new Error(`${reply.status} for ${key}`)
  else if (+reply.headers.get('content-length') !== fs.statSync(key).size) different.push(key)
})
console.log(`${files.length} files here, ${missing.length} not online yet, ${different.length} online in another size (left alone)`)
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
