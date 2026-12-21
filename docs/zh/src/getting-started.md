# 快速开始

## 安装

```bash
bun install
bun run build
```

构建产出单个自包含 ESM 入口 `dist/ucoco.js`，以及全量 IIFE 单脚本 `dist/ucoco.global.js`。每个入口各配一个同名 `.d.ts`（`dist/ucoco.d.ts` 与 `dist/ucoco.global.d.ts`），由 TS 源码生成，两份声明描述同一示例导出集。

## 作为 ESM 模块使用

完整 API 均可通过 `u` 命名空间访问，`src/ucoco.ts` 提供了一小组可编辑的具名导出作为示例。没有默认导出，也没有全局对象。可以从 `u` 解构以获得完整访问能力，也可以在 `src/ucoco.ts` 中为应用直接导入的符号添加具名导出。

```js
import { u } from 'ucoco'
const { game, director, Scene, LayerColor, color } = u

game.config = {
  id: 'gameCanvas',
  width: 800,
  height: 480,
  renderMode: 0, // 0 = Canvas，1 = WebGL
}

game.onStart = () => {
  const scene = new Scene()
  const layer = new LayerColor(color(40, 40, 40, 255))
  scene.addChild(layer)
  director.runScene(scene)
}

game.run()
```

如需使用完整的旧命名空间，显式导入 `u` 即可——它只是一个普通的具名导出，不是全局对象：

```js
import { u } from 'ucoco'
const scene = new u.Scene()
```

## UI、Studio 与物理

UI 控件、Cocos Studio 运行时类与物理辅助对象位于 `u` 命名空间（通过 `u.use()` 激活）：

```js
import { u, use } from 'ucoco'
use(u.uUI)
use(u.uStudio)
// u.planck 与 u.PhysicsSprite 同样可用
```

## 运行环境

ucoco 以 `es2015` 为构建目标，面向现代浏览器。不在支持范围内：旧版 IE9 时代特性，以及 native JS-Binding Engine 兼容。

完整升级清单见[迁移指南](./migration.md)。
