# 快速开始

## 安装

```bash
bun install
bun run build
```

构建会生成 `dist/ucoco.js` 及其 sourcemap。TypeScript 声明手工维护在 `@types/` 中，并通过包的 `types` 字段暴露。

## 作为 ESM 模块使用

```js
import cc, { game, director, planck } from 'ucoco'

game.config = {
  id: 'gameCanvas',
  width: 800,
  height: 480,
  renderMode: 0, // 0 = Canvas，1 = WebGL
}

game.onStart = () => {
  const scene = new cc.Scene()
  const layer = new cc.LayerColor(cc.color(40, 40, 40, 255))
  scene.addChild(layer)
  director.runScene(scene)
}

game.run()
```

导入 ESM 入口时会同时写入 `globalThis.cc` 与 `window.cc`，因此依赖全局 `cc` 的旧代码可以在模块加载后继续运行。

## 运行环境

ucoco 的构建目标是 `es2015`，面向现代浏览器。项目不再支持 IE9 时代浏览器，也不再兼容 native JS-Binding Engine。

完整升级清单见[迁移指南](./migration.md)。
