# API 参考概览

API 沿用原始 Cocos2d-html5 文档的命名空间分组，并按 ucoco 命名规范重命名：`u`（核心）、`uStudio`（Cocos Studio 运行时）、`uUI`（Cocos GUI 控件）以及少量独立辅助对象。`sp` 命名空间已随 `extensions/spine/` 一并移除；由于 native/JSB 支持已移除，本文档不包含 `jsb` 命名空间。

这些章节是精选参考，而非对每个遗留符号页面的机械复制，重点介绍可完全通过代码创建和驱动的 API。

签名级的[生成 API 参考](./generated/README.md)由源码中的英文 TSDoc 注释生成；中文页来自已纳入版本控制的翻译缓存，需更新时配置 LLM API key 并运行 `docs:translate`。

## 包导出

完整 API 均在 `u` 上，可按需解构使用。`src/main.ts` 中那小组具名导出是可编辑的示例——若希望直接导入某个符号，可在其中添加对应具名导出：

```js
import { u } from 'ucoco'
const { game, view, director, loader, sys, Class, planck } = u
```

完整旧命名空间通过具名导出 `u` 提供：

```js
import { u } from 'ucoco'
```

不存在 `cc` 导出，也不会向 `globalThis` 或 `window` 挂载任何对象。UI 控件、Cocos Studio 运行时类与物理辅助对象位于 `u` 命名空间，可通过 `u.use()` 激活；IIFE global 产物暴露全量 API。

## 类型

包的 `types` 字段指向由 TypeScript 源码生成的 `dist/types/ucoco.d.ts`。遗留动态运行时部分仍回退为 `any`。
