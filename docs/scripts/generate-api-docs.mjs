/**
 * 从 TypeScript 源码的 TSDoc 注释生成 mdBook 双语 API 参考页。
 *
 * 约定（见 todos / 已批准计划）：
 * - 源码注释为英文唯一真源（标准 TSDoc：@param / @returns / @deprecated / @example）；
 * - 英文页直接从源码生成；中文页由翻译缓存（docs/i18n/zh-api-cache.json）生成；
 * - 缓存未命中时回退英文并告警；docs:translate 用 LLM 增量补齐缓存。
 */

import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import {
  DocNodeKind,
  TSDocConfiguration,
  TSDocParser,
} from '@microsoft/tsdoc'
import { translateText, getMissing, saveCache } from './translate-api.mjs'

// docs:api 默认离线只读缓存；docs:translate 显式联网增量补齐缓存。
const allowTranslate = process.argv.includes('--translate')

const root = path.resolve(import.meta.dir, '../..')
const srcDir = path.join(root, 'src')
const docsDir = path.join(root, 'docs')

const warnings = []

// ---------------------------------------------------------------------------
// TSDoc 解析
// ---------------------------------------------------------------------------

const tsdocConfig = new TSDocConfiguration()
const tsdocParser = new TSDocParser(tsdocConfig)

function nodeText(node) {
  if (!node) return ''
  switch (node.kind) {
    case DocNodeKind.PlainText:
      return node.text
    case DocNodeKind.CodeSpan:
      return node.code
    case DocNodeKind.SoftBreak:
      return ' '
    case DocNodeKind.LinkTag:
      return nodeText(node.linkText ?? node.content)
    default:
      return node.nodes ? node.nodes.map(nodeText).join('') : ''
  }
}

// 把一段英文文本译成中文（缓存命中直接返回，未命中回退英文并告警）。
async function toZh(en, where) {
  if (!en) return ''
  const zh = await translateText(en, allowTranslate)
  return zh
}

async function parseComment(raw, where) {
  const result = { zh: '', en: '', params: [], returns: { zh: '', en: '' }, examples: { zh: [], en: [] }, deprecated: { zh: '', en: '' } }
  if (!raw) {
    warnings.push(`${where}: 缺少注释，生成页将只显示签名`)
    return result
  }

  const context = tsdocParser.parseString(raw)
  for (const message of context.log.messages) {
    warnings.push(`${where}: TSDoc ${message.messageId} - ${message.text}`)
  }
  const doc = context.docComment

  const summary = nodeText(doc.summarySection).trim()
  result.en = summary
  result.zh = await toZh(summary, where)

  for (const param of doc.params) {
    const en = nodeText(param.content).trim()
    result.params.push({ name: param.parameterName, en, zh: await toZh(en, where) })
  }

  if (doc.returnsBlock) {
    const en = nodeText(doc.returnsBlock.content).trim()
    result.returns = { en, zh: await toZh(en, where) }
  }
  if (doc.deprecatedBlock) {
    const en = nodeText(doc.deprecatedBlock.content).trim()
    result.deprecated = { en, zh: await toZh(en, where) }
  }
  for (const block of doc.customBlocks) {
    if (block.blockTag.tagName !== '@example') continue
    const text = nodeText(block.content).trim()
    result.examples.en.push(text)
    result.examples.zh.push(await toZh(text, where))
  }

  return result
}

// ---------------------------------------------------------------------------
// TS AST 收集公开导出
// ---------------------------------------------------------------------------

function walkTsFiles(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return walkTsFiles(full)
    if (!entry.name.endsWith('.ts') || entry.name.endsWith('.d.ts')) return []
    return [full]
  })
}

const tsFiles = walkTsFiles(srcDir).sort()
const program = ts.createProgram({
  rootNames: tsFiles,
  options: {
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    strict: false,
    skipLibCheck: true,
    noEmit: true,
  },
})
const checker = program.getTypeChecker()

function groupOf(relative) {
  if (relative.startsWith('compression/')) return 'compression'
  if (relative === 'core/cocoa/uGeometry.ts') return 'geometry'
  if (relative === 'core/cocoa/uAffineTransform.ts') return 'affine-transform'
  if (relative === 'core/platform/uMacro.ts') return 'macro'
  if (relative === 'core/platform/uTypes.ts') return 'types'
  if (relative.startsWith('core/platform/')) return 'platform'
  if (relative.startsWith('kazmath/')) return 'math'
  return null
}

function typeOf(node, fallback) {
  try {
    return checker.typeToString(
      checker.getTypeAtLocation(node),
      node,
      ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope,
    )
  } catch {
    return fallback
  }
}

function signatureOf(declaration, name) {
  const fallback = name
  if (ts.isFunctionDeclaration(declaration)) {
    const params = declaration.parameters
      .map((param) => {
        const type = param.type ? param.type.getText() : typeOf(param, 'any')
        return `${param.name.getText()}${param.questionToken ? '?' : ''}: ${type}`
      })
      .join(', ')
    const returns = declaration.type ? declaration.type.getText() : typeOf(declaration, 'any')
    return `function ${name}(${params}): ${returns}`
  }
  if (ts.isClassDeclaration(declaration)) return `class ${name}`
  if (ts.isInterfaceDeclaration(declaration)) return `interface ${name}`
  if (ts.isTypeAliasDeclaration(declaration)) return `type ${name} = ${declaration.type.getText()}`
  if (ts.isVariableDeclaration(declaration)) {
    const keyword = declaration.parent?.parent?.declarationList?.flags & ts.NodeFlags.Const ? 'const' : 'let'
    return `${keyword} ${name}: ${declaration.type ? declaration.type.getText() : typeOf(declaration, 'any')}`
  }
  if (ts.isEnumDeclaration(declaration)) return `enum ${name}`
  return fallback
}

const groups = new Map()

for (const sourceFile of program.getSourceFiles()) {
  if (!sourceFile.fileName.startsWith(srcDir)) continue
  const relative = path.relative(srcDir, sourceFile.fileName).split(path.sep).join('/')
  const group = groupOf(relative)
  if (!group) continue
  if (!groups.has(group)) groups.set(group, [])

  // 部分 legacy 模块先声明导出、后在赋值处补 TSDoc；这里按变量名收集赋值注释。
  const assignmentDoc = new Map()
  for (const statement of sourceFile.statements) {
    const js = statement.jsDoc?.map((doc) => doc.getText()).join('\n') ?? ''
    if (!js) continue
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name) && declaration.initializer) {
          assignmentDoc.set(declaration.name.text, js)
        }
      }
    } else if (ts.isExpressionStatement(statement) && ts.isBinaryExpression(statement.expression)) {
      const left = statement.expression.left
      if (ts.isIdentifier(left)) assignmentDoc.set(left.text, js)
    }
  }

  let lastDocRaw = ''
  let lastWasExport = false

  for (const statement of sourceFile.statements) {
    const modifiers = ts.getModifiers(statement) ?? []
    const isExport = modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
    if (!isExport) {
      lastWasExport = false
      lastDocRaw = ''
      continue
    }

    let declarations = []
    if (ts.isClassDeclaration(statement) || ts.isInterfaceDeclaration(statement)
      || ts.isTypeAliasDeclaration(statement) || ts.isEnumDeclaration(statement)
      || ts.isFunctionDeclaration(statement)) {
      declarations = [statement]
    } else if (ts.isVariableStatement(statement)) {
      declarations = statement.declarationList.declarations
    }
    if (!declarations.length) continue

    for (const declaration of declarations) {
      if (!declaration.name || !ts.isIdentifier(declaration.name)) continue
      const name = declaration.name.text
      if (name.startsWith('_') || name === 'default') continue
      const where = `${relative}:${name}`
      const jsDocs = declaration.jsDoc?.length ? declaration.jsDoc : statement.jsDoc
      const ownRaw = jsDocs?.map((doc) => doc.getText()).join('\n') ?? ''
      // 源码用一条注释描述一组连续常量时，让组内后续导出继承该注释。
      const raw = ownRaw || assignmentDoc.get(name) || (lastWasExport ? lastDocRaw : '')
      if (ownRaw) lastDocRaw = ownRaw
      lastWasExport = true
      const comment = await parseComment(raw, where)
      groups.get(group).push({
        name,
        signature: signatureOf(declaration, name),
        file: relative,
        ...comment,
      })
    }
  }
}

// ---------------------------------------------------------------------------
// 生成 Markdown
// ---------------------------------------------------------------------------

const groupTitles = {
  zh: {
    'geometry': '几何',
    'affine-transform': '仿射变换',
    'compression': '压缩',
    'math': '数学（kazmath）',
    'types': '基础类型',
    'macro': '宏与工具',
    'platform': '平台配置',
  },
  en: {
    'geometry': 'Geometry',
    'affine-transform': 'Affine Transform',
    'compression': 'Compression',
    'math': 'Math (kazmath)',
    'types': 'Core Types',
    'macro': 'Macros and Utilities',
    'platform': 'Platform Configuration',
  },
}

function renderSymbol(symbol, lang) {
  const lines = [`## ${symbol.name}`, '', '```ts', symbol.signature, '```', '']
  const summary = symbol[lang] || symbol.zh || symbol.en
  if (summary) lines.push(summary, '')
  if (symbol.params.length) {
    lines.push(lang === 'zh' ? '| 参数 | 说明 |' : '| Parameter | Description |')
    lines.push(lang === 'zh' ? '| --- | --- |' : '| --- | --- |')
    for (const param of symbol.params) {
      lines.push(`| \`${param.name}\` | ${param[lang] || param.zh || param.en} |`)
    }
    lines.push('')
  }
  const returns = symbol.returns?.[lang] || symbol.returns?.zh || symbol.returns?.en
  if (returns) {
    lines.push(lang === 'zh' ? `返回：${returns}` : `Returns: ${returns}`, '')
  }
  const examples = symbol.examples?.[lang] ?? []
  if (examples.length) {
    lines.push(lang === 'zh' ? '示例：' : 'Example:', '')
    for (const example of examples) {
      lines.push('```ts', example, '```', '')
    }
  }
  if (symbol.deprecated?.zh || symbol.deprecated?.en) {
    const deprecated = symbol.deprecated[lang] || symbol.deprecated.zh || symbol.deprecated.en
    lines.push(lang === 'zh' ? `> 已废弃：${deprecated}` : `> Deprecated: ${deprecated}`, '')
  }
  lines.push(`<!-- source: ${symbol.file} -->`, '')
  return lines.join('\n')
}

function renderGroup(group, symbols, lang) {
  const title = groupTitles[lang][group] ?? group
  const heading = lang === 'zh' ? `# ${title} API` : `# ${title} API`
  const note = lang === 'zh'
    ? '> 本页由源码 TSDoc 注释自动生成，请勿手工编辑。'
    : '> Generated from TSDoc comments in the source. Do not edit by hand.'
  const list = lang === 'zh' ? '## 符号' : '## Symbols'
  const body = [...symbols]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((symbol) => renderSymbol(symbol, lang))
    .join('\n')
  return [heading, '', note, '', list, '', body].join('\n')
}

for (const lang of ['zh', 'en']) {
  const outDir = path.join(docsDir, lang, 'src', 'api', 'generated')
  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })

  const indexLines = lang === 'zh'
    ? ['# 生成的 API 参考', '', '> 本页及下列页面由源码 TSDoc 注释自动生成，请勿手工编辑。', '', '## 分组', '']
    : ['# Generated API Reference', '', '> This page and the pages below are generated from TSDoc comments. Do not edit by hand.', '', '## Groups', '']

  for (const [group, symbols] of [...groups.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    writeFileSync(path.join(outDir, `${group}.md`), renderGroup(group, symbols, lang), 'utf8')
    const title = groupTitles[lang][group] ?? group
    indexLines.push(`- [${title}](./${group}.md)（${symbols.length}）`)
  }
  writeFileSync(path.join(outDir, 'README.md'), `${indexLines.join('\n')}\n`, 'utf8')
}

const missing = getMissing()
if (missing.length) {
  for (const key of missing) warnings.push(`翻译缓存未命中，中文页回退英文: ${key.slice(0, 80)}`)
}

// docs:translate 模式：把 LLM 新译出的条目写回缓存。
if (allowTranslate) {
  const count = saveCache()
  console.log(`Translation cache saved: ${count} entries`)
}

if (warnings.length) {
  console.warn(`API docs: ${warnings.length} warning(s):`)
  for (const warning of warnings.slice(0, 30)) console.warn(`  - ${warning}`)
  if (warnings.length > 30) console.warn(`  ... ${warnings.length - 30} more`)
}
console.log(`API docs generated: ${[...groups.keys()].length} groups, ${[...groups.values()].reduce((sum, list) => sum + list.length, 0)} symbols x 2 languages`)
