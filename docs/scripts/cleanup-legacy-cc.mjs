/**
 * 一次性迁移工具：清理源码注释与日志字符串中的遗留 `cc.*` 命名。
 *
 * 背景：阶段 0–8 后源码已全量 TS 化、ESM-only、无全局 `cc`，但注释/日志里
 * 仍残留上游 `cc.Point` / `cc.Node` 等写法，导致 TSDoc 生成的文档与源码不一致。
 *
 * 处理范围（仅改写以下区域，代码区不动）：
 * 1. 注释区（SingleLine/MultiLineCommentTrivia）与字符串区（StringLiteral、
 *    NoSubstitutionTemplateLiteral、TemplateHead/Middle/Tail）；
 * 2. 进入生成文档的 7 个分组源文件额外做旧 JSDoc 标签 → 标准 TSDoc 规范化。
 *
 * 用法：
 *   bun docs/scripts/cleanup-legacy-cc.mjs --dry-run --report
 *   bun docs/scripts/cleanup-legacy-cc.mjs --report
 *   bun docs/scripts/cleanup-legacy-cc.mjs            # 实际写入
 *
 * 幂等：重复运行不会产生额外改动。
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const root = path.resolve(import.meta.dir, '../..')
const srcDir = path.join(root, 'src')

const args = new Set(process.argv.slice(2))
const dryRun = args.has('--dry-run')
const wantReport = args.has('--report')

// ---------------------------------------------------------------------------
// 禁区：精确的 `cc.X` 序列，替换时原样保留。
// - `cc.js` / `cc.ts`：模块路径 `./cc.js`、`src/cc.ts` 的组成部分；
// - `cc.vertexz`：TMX 地图属性名（文档专名，非符号引用）。
// 注意：`cc.mat` / `cc.delaTime` 虽在计划中列为 TMX 属性名，但实际源码中
// 仅出现在日志前缀与 @deprecated 说明里，属于符号引用，需清理，故不保护。
// 不含 `cc.` 的禁区（如 `CCRectUnion`、`globalThis.cc = cc`）不会被正则命中，无需保护。
// ---------------------------------------------------------------------------
const PROTECTED = new Set(['cc.js', 'cc.ts', 'cc.vertexz'])
const CC_REF = /\bcc\.([A-Za-z_$][\w$]*)/g

// 明确拼写错误的历史符号：先修正为正确符号名，再去掉 cc. 前缀。
// 这些在注释/日志里以错误拼写出现，机械去前缀会把错误传播到生成文档。
const SYMBOL_FIXES = {
  'cc.SpriteFrameCahce': 'cc.SpriteFrameCache',
  'cc.ParticleSysytem': 'cc.ParticleSystem',
  'cc.OarticleGalaxy': 'cc.ParticleGalaxy',
  'cc.Progresstimer': 'cc.ProgressTimer',
  'cc.LayerMultiple': 'cc.LayerMultiplex',
  'cc.EaseQuadRaticActionIn': 'cc.EaseQuadraticActionIn',
  'cc.Text_ALIGNMENT_RIGHT': 'cc.TEXT_ALIGNMENT_RIGHT',
  'cc.delaTime': 'cc.delayTime',
}

// 统计：被替换的 `cc.X` token 分布 + 规范化标签计数
const tokenCounts = new Map()
const tsdocCounts = new Map()
let regionEdits = 0

function bump(map, key) {
  map.set(key, (map.get(key) ?? 0) + 1)
}

/** 注释/字符串区内的 `cc.X → X`，迭代至稳定以处理 `cc.cc.X`。 */
function rewriteCcRefs(text) {
  let prev
  do {
    prev = text
    text = text.replace(CC_REF, (full, name) => {
      if (PROTECTED.has(full)) return full
      bump(tokenCounts, full)
      const fixed = SYMBOL_FIXES[full]
      return fixed ? fixed.slice(3) : name
    })
  } while (text !== prev)
  return text
}

/** 是否属于进入生成文档的 7 个分组（与 generate-api-docs.mjs 的 groupOf 保持一致）。 */
function inDocGroup(relative) {
  return (
    relative.startsWith('compression/') ||
    relative === 'core/cocoa/uGeometry.ts' ||
    relative === 'core/cocoa/uAffineTransform.ts' ||
    relative.startsWith('core/platform/') ||
    relative.startsWith('kazmath/')
  )
}

/** 单行旧 JSDoc 标签 → 标准 TSDoc / 普通文本；返回 null 表示删除该行。 */
function normalizeTagLine(line) {
  // 仅处理 JSDoc 注释行（形如 ` * @tag ...`），保留前缀缩进。
  const m = line.match(/^(\s*\*?\s*)@([A-Za-z]+)\b(.*)$/)
  if (!m) return line
  const [, prefix, tag, restRaw] = m
  const rest = restRaw.trim()

  switch (tag.toLowerCase()) {
    // 签名已表达，删除整行。
    case 'class':
    case 'function':
    case 'constant':
      return null
    case 'name':
    case 'memberof':
      return null
    // 内部实现标记：转为说明文本，避免空注释块与未定义标签 warning。
    case 'ignore':
      bump(tsdocCounts, '@ignore')
      return `${prefix}Internal implementation detail.`
    // 类型信息并入正文，消除裸花括号与未定义标签 warning。
    case 'type': {
      const t = rest.replace(/^\{([^}]*)\}$/, '$1')
      bump(tsdocCounts, '@type')
      return `${prefix}Type: ${t}.`
    }
    // 标准 TSDoc 标签。
    case 'param': {
      const pm = rest.match(/^\{([^}]*)\}\s+(\S+)(.*)$/)
      if (!pm) return line
      const [, type, name, tailRaw] = pm
      let tail = tailRaw.trim().replace(/^-\s*/, '')
      const suffix = `(Type: ${type})`
      return tail
        ? `${prefix}@param ${name} - ${tail} ${suffix}`
        : `${prefix}@param ${name} ${suffix}`
    }
    case 'return':
    case 'returns': {
      const rm = rest.match(/^\{([^}]*)\}\s*(.*)$/)
      if (!rm) return line
      const [, type, tailRaw] = rm
      const tail = tailRaw.trim()
      return `${prefix}@returns ${tail || `(Type: ${type})`}`
    }
    // 并入 summary 的普通文本。
    case 'extends':
    case 'extend':
      bump(tsdocCounts, `@${tag}`)
      return `${prefix}Extends: ${rest}.`
    case 'property': {
      const pm = rest.match(/^\{([^}]*)\}\s+(\S+)(.*)$/)
      if (!pm) return line
      const [, type, name, tailRaw] = pm
      const tail = tailRaw.trim().replace(/^-\s*/, '')
      bump(tsdocCounts, '@property')
      return `${prefix}- ${name} (${type}): ${tail}`
    }
    default:
      return line
  }
}

/** 对整个注释块做 TSDoc 规范化（含内联 `@lends` 注释删除）。 */
function normalizeTsdocBlock(text) {
  // 纯 `@lends` 内联注释（如 `/** @lends cc.view# */`）整块删除。
  if (/^\/\*\*?\s*@lends\b[^]*\*\/\s*$/.test(text)) {
    bump(tsdocCounts, '@lends-block')
    return ''
  }

  let out = text
  // 去掉 HTML 换行标签。
  out = out.replace(/<br\s*\/?>/gi, '')
  // 逐行处理标签。
  const lines = out.split('\n')
  const kept = []
  for (const line of lines) {
    const normalized = normalizeTagLine(line)
    if (normalized === null) {
      const tag = line.match(/@([A-Za-z]+)/)?.[1] ?? 'unknown'
      bump(tsdocCounts, `@${tag}`)
      continue
    }
    kept.push(normalized)
  }
  return kept.join('\n')
}

/** 用 TS Scanner 收集注释/字符串字面量的字符范围。 */
function collectRegions(text) {
  const scanner = ts.createScanner(
    ts.ScriptTarget.Latest,
    false, // skipTrivia = false，保留注释
    ts.LanguageVariant.Standard,
    text,
  )
  const regions = []
  let token = scanner.scan()
  while (token !== ts.SyntaxKind.EndOfFileToken) {
    let kind
    switch (token) {
      case ts.SyntaxKind.SingleLineCommentTrivia:
      case ts.SyntaxKind.MultiLineCommentTrivia:
        kind = 'comment'
        break
      case ts.SyntaxKind.StringLiteral:
      case ts.SyntaxKind.NoSubstitutionTemplateLiteral:
      case ts.SyntaxKind.TemplateHead:
      case ts.SyntaxKind.TemplateMiddle:
      case ts.SyntaxKind.TemplateTail:
        kind = 'string'
        break
      default:
        break
    }
    if (kind) regions.push({ start: scanner.getTokenPos(), end: scanner.getTextPos(), kind })
    token = scanner.scan()
  }
  return regions
}

/** 对单个文件应用改写；返回 { updated, changed }。 */
function rewriteFile(text, relative) {
  const regions = collectRegions(text)
  let out = text
  // 从后往前改写，避免前面的区域因长度变化而错位。
  for (let i = regions.length - 1; i >= 0; i--) {
    const { start, end, kind } = regions[i]
    const original = text.slice(start, end)
    let updated = rewriteCcRefs(original)
    if (kind === 'comment' && inDocGroup(relative)) {
      updated = normalizeTsdocBlock(updated)
    }
    if (updated !== original) {
      out = out.slice(0, start) + updated + out.slice(end)
      regionEdits++
    }
  }
  return { updated: out, changed: out !== text }
}

function walk(dir, base = '', files = []) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry)
    const st = statSync(full)
    const relative = base ? `${base}/${entry}` : entry
    if (st.isDirectory()) walk(full, relative, files)
    else if (entry.endsWith('.ts')) files.push({ full, relative })
  }
  return files
}

// ---------------------------------------------------------------------------
// 主流程
// ---------------------------------------------------------------------------
const files = walk(srcDir)
let changedFiles = 0

for (const { full, relative } of files) {
  const original = readFileSync(full, 'utf8')
  const { updated, changed } = rewriteFile(original, relative)
  if (!changed) continue
  changedFiles++
  if (!dryRun) writeFileSync(full, updated, 'utf8')
}

if (wantReport) {
  const sorted = [...tokenCounts.entries()].sort((a, b) => b[1] - a[1])
  console.log(`扫描文件: ${files.length}`)
  console.log(`改动文件: ${changedFiles}  改动区域: ${regionEdits}`)
  console.log(`替换 cc.X 总数: ${[...tokenCounts.values()].reduce((s, n) => s + n, 0)}`)
  console.log('\n=== 替换 token 分布 ===')
  for (const [token, count] of sorted) console.log(`  ${String(count).padStart(5)}  ${token}`)
  console.log('\n=== TSDoc 规范化计数 ===')
  for (const [tag, count] of [...tsdocCounts.entries()].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${String(count).padStart(5)}  ${tag}`)
  }
}

console.log(
  `${dryRun ? '[dry-run] ' : ''}cleanup-legacy-cc: ${changedFiles}/${files.length} files changed, ${regionEdits} regions edited`,
)
