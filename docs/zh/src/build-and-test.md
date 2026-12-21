# 构建与测试

## 命令

```bash
bun install
bun run build        # tsdown -> dist/ucoco.js + ucoco.global.js（各配一个 .d.ts）
bun test             # 产物/源码检查 + 类型检查
bun run typecheck       # 对 src/ 执行严格 tsc
bun run typecheck:tests # 对 tests/ 与 tsdown.config.ts 执行严格 tsc
bun run smoke           # Canvas 与 WebGL 无头冒烟测试
bun run docs:api     # 重新生成 API 页面（离线，使用翻译缓存）
bun run docs:translate # 用 LLM 增量更新中文缓存（需 UCOCO_LLM_API_KEY）
bun run docs:build   # 构建中英双语 mdBook
bun run docs:check   # 校验 SUMMARY 一致性与本地链接
bun run docs:serve   # 本地托管 docs/site
```

源码 TSDoc 注释只写英文，是唯一真源。英文 API 页直接由源码生成；中文页由
`docs/i18n/zh-api-cache.json`（已纳入版本控制，因此 `docs:api` 可离线复现）生成，
缓存未命中时回退英文并告警。设置 `UCOCO_LLM_API_KEY`（可选 `UCOCO_LLM_BASE_URL` /
`UCOCO_LLM_MODEL`）后运行 `docs:translate` 可增量补齐缺失译文。

`tsdown` 把 npm 依赖打进两个产物。`tsdown.config.ts` 产出 `dist/ucoco.js` + `dist/ucoco.d.ts` 与 `dist/ucoco.global.js` + `dist/ucoco.global.d.ts`；声明由 TypeScript 源码生成，不再手工维护，两份 d.ts 描述的是来自 `src/ucoco.ts` 的同一示例导出集。

## 冒烟覆盖

`tests/smoke.mjs` 启动本地 HTTP 服务，并对两种渲染模式运行无头 Chrome。它检查：

- ESM 具名导入与全量 IIFE `window.u` 全局脚本；
- `u.use()` 插件注册（链式、幂等）；
- `planck` 与 `io` 可用；
- 产物中不存在 `cc.gaf`；
- planck world 中可创建 `PhysicsSprite`、`PhysicsDebugNode` 与 `ColliderDetector`；
- 至少渲染一帧且无 JavaScript 错误。

## 文档构建

`docs/scripts/build-docs.mjs` 把 `docs/theme/` 复制到各语言 book，对 `en` 与 `zh` 执行 `mdbook build`，并写入 `docs/site/index.html` 用于语言检测。生成的 `docs/site/` 目录已被 git 忽略。

mdBook 是外部二进制。运行 `docs:build` 前请先按 mdBook 文档安装它。
