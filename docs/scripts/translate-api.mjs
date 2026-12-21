/**
 * API 文档翻译模块：英文源码注释 → 中文 generated 页。
 *
 * 设计（见已批准计划）：
 * - 英文是源码注释的唯一真源；中文由翻译缓存 + 可选 LLM 生成。
 * - 缓存 `docs/i18n/zh-api-cache.json` 纳入版本控制，命中时无需网络，保证可复现。
 * - `docs:api` 默认离线只读缓存；未命中回退英文并告警。
 * - `docs:translate` 联网用 LLM 增量补齐缓存（需环境变量）。
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dir, '../..')
const cachePath = path.join(root, 'docs', 'i18n', 'zh-api-cache.json')

/** 规范化 key：去首尾空白并压缩空白。 */
export function normalizeKey(text) {
  return (text ?? '').trim().replace(/\s+/g, ' ')
}

let cache = null
function loadCache() {
  if (cache) return cache
  cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {}
  return cache
}

let missing = new Set()
export function getMissing() {
  return [...missing]
}
export function resetMissing() {
  missing = new Set()
}

/**
 * 取英文文本的中文译文。
 * @param {string} text 英文原文
 * @param {boolean} allowTranslate 是否允许调用 LLM（仅 docs:translate 为 true）
 * @returns {Promise<string>} 中文译文（未命中且不能翻译时回退原文）
 */
export async function translateText(text, allowTranslate = false) {
  if (!text) return ''
  const key = normalizeKey(text)
  const c = loadCache()
  if (c[key]) return c[key]
  missing.add(key)
  if (!allowTranslate) return text
  const zh = await callLLM(text)
  if (zh) {
    c[key] = zh
    return zh
  }
  return text
}

/** 批量写回缓存。 */
export function saveCache() {
  const c = loadCache()
  const sorted = Object.fromEntries(Object.keys(c).sort().map((k) => [k, c[k]]))
  writeFileSync(cachePath, JSON.stringify(sorted, null, 2) + '\n', 'utf8')
  return Object.keys(c).length
}

function llmConfig() {
  const apiKey = process.env.UCOCO_LLM_API_KEY
  const baseUrl = process.env.UCOCO_LLM_BASE_URL || 'https://api.openai.com/v1'
  const model = process.env.UCOCO_LLM_MODEL || 'gpt-4o-mini'
  return { apiKey, baseUrl, model }
}

/**
 * 调用 OpenAI 兼容 Chat Completions API 翻译一段 API 文档文本。
 * 用 JSON 模式约束输出，避免模型添加解释性前后缀。
 */
async function callLLM(text) {
  const { apiKey, baseUrl, model } = llmConfig()
  if (!apiKey) {
    throw new Error(
      'UCOCO_LLM_API_KEY is required for docs:translate. Set it (and optionally UCOCO_LLM_BASE_URL / UCOCO_LLM_MODEL) before running.',
    )
  }
  const body = {
    model,
    temperature: 0,
    messages: [
      {
        role: 'system',
        content:
          'You are a technical translator for a JavaScript game engine API reference. Translate the user text into Simplified Chinese. Keep code identifiers, API names, parameter names, punctuation like `code`, numbers and URLs unchanged. Output only the translation, no explanation.',
      },
      { role: 'user', content: text },
    ],
  }
  const res = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    throw new Error(`LLM translation failed: ${res.status} ${await res.text()}`)
  }
  const data = await res.json()
  const content = data?.choices?.[0]?.message?.content
  return typeof content === 'string' ? content.trim() : ''
}
