import fs from 'node:fs'
import path from 'node:path'

const docs = path.resolve(import.meta.dir, '..')
const errors = []
const linkPattern = /\]\(([^)]+)\)/g

function withoutAnchor(target) {
  return target.split('#')[0].split('?')[0]
}

function isExternal(target) {
  return /^(https?:|mailto:|#)/.test(target)
}

function summaryTargets(lang) {
  const summary = path.join(docs, lang, 'src', 'SUMMARY.md')
  const content = fs.readFileSync(summary, 'utf8')
  const targets = []
  let match
  while ((match = linkPattern.exec(content))) {
    const target = match[1]
    if (!isExternal(target)) targets.push(withoutAnchor(target))
  }
  return targets
}

function walk(dir) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return walk(full)
    return entry.name.endsWith('.md') ? [full] : []
  })
}

const enTargets = summaryTargets('en')
const zhTargets = summaryTargets('zh')

if (enTargets.join('\n') !== zhTargets.join('\n')) {
  errors.push('English and Chinese SUMMARY.md target paths differ')
}

for (const lang of ['en', 'zh']) {
  const src = path.join(docs, lang, 'src')
  for (const target of summaryTargets(lang)) {
    if (!fs.existsSync(path.join(src, target))) {
      errors.push(`[${lang}] missing summary target: ${target}`)
    }
  }

  for (const file of walk(src)) {
    const content = fs.readFileSync(file, 'utf8')
    let match
    while ((match = linkPattern.exec(content))) {
      const target = match[1]
      if (isExternal(target)) continue
      const resolved = path.resolve(path.dirname(file), withoutAnchor(target))
      if (!fs.existsSync(resolved)) {
        errors.push(`[${lang}] broken link in ${path.relative(docs, file)}: ${target}`)
      }
    }
  }

  for (const asset of ['language-picker.css', 'language-picker.js']) {
    if (!fs.existsSync(path.join(docs, lang, 'theme', asset))) {
      errors.push(`[${lang}] missing theme asset: ${asset}`)
    }
  }
}

const site = path.join(docs, 'site')
for (const lang of ['en', 'zh']) {
  const index = path.join(site, lang, 'index.html')
  if (fs.existsSync(site) && !fs.existsSync(index)) {
    errors.push(`missing built page: ${path.relative(docs, index)}`)
  }
}

if (errors.length) {
  for (const error of errors) console.error(error)
  process.exit(1)
}

console.log('docs check passed')
