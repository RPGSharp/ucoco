# 构建与测试

## 命令

```bash
bun install
bun run build        # tsdown -> dist/ucoco.js
bun test             # 产物/源码检查 + 类型检查
bun run smoke        # Canvas 与 WebGL 无头冒烟测试
bun run docs:build   # 构建中英文 mdBook
bun run docs:check   # 校验 SUMMARY 一致性与本地链接
bun run docs:serve   # 本地托管 docs/site
```

`tsdown` 会把 npm 依赖打进单个 ESM 文件。`tsdown.config.js` 有意保留 `dts: false`；声明文件统一维护在 `@types/`。

## 冒烟覆盖

`tests/smoke.mjs` 会启动本地 HTTP 服务，并用无头 Chrome 分别测试两种渲染模式。检查内容包括：

- 全局 `cc` 桥接；
- `cc.planck` 与 `cc.io` 可用；
- `cc.gaf` 不存在；
- planck world 与 `PhysicsSprite`、`PhysicsDebugNode`、`ColliderDetector`；
- 至少渲染一帧且没有 JavaScript 错误。

## 文档构建

`docs/scripts/build-docs.mjs` 会把 `docs/theme/` 复制到每种语言的 book，分别执行 `mdbook build`，并生成用于语言探测的 `docs/site/index.html`。生成的 `docs/site/` 已被 git 忽略。

mdBook 是外部二进制。运行 `docs:build` 前请先按 mdBook 官方文档安装。
