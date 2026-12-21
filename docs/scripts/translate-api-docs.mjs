/**
 * docs:translate —— 用 LLM 增量补齐中文翻译缓存。
 *
 * 复用 generate-api-docs.mjs 的解析流程（--translate 模式），仅缓存未命中的
 * 英文文本会调用 LLM，结果写回 docs/i18n/zh-api-cache.json（纳入版本控制）。
 * 需要环境变量：UCOCO_LLM_API_KEY（必填），UCOCO_LLM_BASE_URL / UCOCO_LLM_MODEL（可选）。
 */

import { spawnSync } from 'node:child_process'

// 生成器使用 Bun 的 import.meta.dir，必须用 bun 启动。
const generator = new URL('./generate-api-docs.mjs', import.meta.url).pathname
const result = spawnSync('bun', [generator, '--translate'], {
  stdio: 'inherit',
  cwd: process.cwd(),
})
process.exit(result.status ?? 1)
