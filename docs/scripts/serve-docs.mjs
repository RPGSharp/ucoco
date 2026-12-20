import { serve } from 'bun'
import fs from 'node:fs'
import path from 'node:path'

const root = path.join(import.meta.dir, '..', 'site')
if (!fs.existsSync(root)) {
  console.error('docs/site does not exist. Run `bun run docs:build` first.')
  process.exit(1)
}

const mime = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
}

const port = Number(process.env.PORT || 3000)
const server = serve({
  port,
  fetch(req) {
    const url = new URL(req.url)
    let pathname = decodeURIComponent(url.pathname)
    if (pathname.endsWith('/')) pathname += 'index.html'

    let file = path.resolve(root, '.' + pathname)
    if (!file.startsWith(root)) return new Response('Forbidden', { status: 403 })

    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      file = path.join(file, 'index.html')
    }
    if (!fs.existsSync(file)) return new Response('Not found', { status: 404 })

    const type = mime[path.extname(file)] || 'application/octet-stream'
    return new Response(fs.readFileSync(file), { headers: { 'content-type': type } })
  },
})

console.log(`Docs server: http://localhost:${server.port}`)
