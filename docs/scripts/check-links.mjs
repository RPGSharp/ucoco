import fs from 'node:fs'
import path from 'node:path'

const docs = path.resolve(import.meta.dir, '..')
const errors = []
const linkPattern = /\]\(([^)]+)\)/g

function withoutAnchor(target) {
  return target.split('#')[0].split('?')[0].replace(/^\.\//, '')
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

// 生成的 API 页必须两语齐全，且每页都在 SUMMARY 中登记。
const generated = {}
for (const lang of ['en', 'zh']) {
  const dir = path.join(docs, lang, 'src', 'api', 'generated')
  if (!fs.existsSync(dir)) {
    errors.push(`[${lang}] missing generated API directory: api/generated`)
    continue
  }
  generated[lang] = fs.readdirSync(dir).filter((name) => name.endsWith('.md')).sort()
  for (const name of generated[lang]) {
    const target = `api/generated/${name}`
    if (!summaryTargets(lang).includes(target)) {
      errors.push(`[${lang}] generated API page missing from SUMMARY: ${target}`)
    }
    if (!fs.statSync(path.join(dir, name)).size) {
      errors.push(`[${lang}] generated API page is empty: ${target}`)
    }
  }
}
if (generated.en && generated.zh && generated.en.join('\n') !== generated.zh.join('\n')) {
  errors.push('English and Chinese generated API page sets differ')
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
