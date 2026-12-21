import { cp, mkdir, rm, writeFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const docs = path.resolve(import.meta.dir, '..')
const site = path.join(docs, 'site')

const probe = spawnSync('mdbook', ['--version'], { stdio: 'ignore' })
if (probe.error || probe.status !== 0) {
  console.error('mdBook is required. Install it from https://rust-lang.github.io/mdBook/guide/installation.html and ensure `mdbook` is on PATH.')
  process.exit(1)
}

const api = spawnSync(process.execPath, [path.join(import.meta.dir, 'generate-api-docs.mjs')], { stdio: 'inherit' })
if (api.error) {
  console.error(api.error)
  process.exit(1)
}
if (api.status !== 0) process.exit(api.status ?? 1)

await rm(site, { recursive: true, force: true })
await mkdir(site, { recursive: true })

for (const lang of ['en', 'zh']) {
  await cp(path.join(docs, 'theme'), path.join(docs, lang, 'theme'), {
    recursive: true,
    force: true,
  })

  const result = spawnSync('mdbook', ['build', path.join(docs, lang)], { stdio: 'inherit' })
  if (result.error) {
    console.error(result.error)
    process.exit(1)
  }
  if (result.status !== 0) process.exit(result.status ?? 1)
}

const redirect = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>ucoco docs</title>
  <script>
    (function () {
      var saved = localStorage.getItem('docs-lang');
      var lang = saved || ((navigator.language || '').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en');
      var base = location.pathname.replace(/[^/]*$/, '');
      location.replace(base + lang + '/');
    })();
  </script>
</head>
<body>
  <p><a href="./en/">English</a> · <a href="./zh/">中文</a></p>
</body>
</html>
`

await writeFile(path.join(site, 'index.html'), redirect, 'utf8')
console.log(`Docs built to ${site}`)
