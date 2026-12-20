# 迁移指南

ucoco 并非所有 Cocos2d-html5 v3.x 工程的无缝替代品。以下变更均为破坏性变更。

## 模块格式

- 只产出 `dist/ucoco.js`，不再提供 `dist/ucoco.iife.js`。
- 源码为带命名导出的 ESM 模块。
- `src/cc.js` 是唯一的兼容层：把命名导出绑定到 `cc.xxx`，并写入 `globalThis.cc` / `window.cc`。

请将 script 标签与 `moduleConfig.json` 加载方式迁移为：

```js
import cc, { game, director } from 'ucoco'
```

## 移除的编辑器资产与 native 层

以下能力已移除，没有直接替代：

- Cocos Builder `.ccb/.ccbi` loader（`BuilderReader`、`*Loader`）。
- Cocos Studio JSON/timeline/action/scene loader（`ccs.load`）。
- GAF `.gaf/.gac` 运行时与查看器（`cc.gaf`）。
- JSB/native API（`jsb.*`）。
- `template/`、`moduleConfig.json`、`bower.json` 以及旧 Ant/Closure/JSDoc 工具链。

可纯代码创建和驱动的运行时类仍然保留：`ccs.Armature`、`ccs.ActionTimeline`、`ccui.*`、GUI 控件、Spine、EditBox 和 `cc.pool`。

## 依赖与物理

- `cc.io` 现在来自 `socket.io-client@4`，服务端必须支持 v4 协议。
- Box2D 与 Chipmunk 全局对象已移除，物理后端改为 `cc.planck`，同时作为包级 `planck` 导出。
- planck 使用米制，节点使用点；`PhysicsSprite` 通过默认 PTM 32 进行换算（`PTMRatio`）。
- 原有 `b2*` 或 `cp.*` 代码需要按 planck 的 world、body、fixture 和 joint API 重写。

## 类型声明

TypeScript 用户通过包 `types` 字段获得 `@types/index.d.ts`。核心 API 有精确声明，长尾 `cc.*` 成员通过索引签名降级为 `any`。

完整移除清单见[已移除 API](./appendix/removed-api.md)。
