# 迁移指南

ucoco 并非所有 Cocos2d-html5 v3.x 工程的直接替代品。以下变更为破坏性变更。

## 模块格式

- 产出单个 ESM 产物 `dist/ucoco.js` 与全量 IIFE 单脚本 `dist/ucoco.global.js`。旧的 `dist/ucoco.iife.js` 名称已不存在。
- IIFE 脚本将全部 API 暴露在 `window.u`（而非旧的 `cc`）。当你希望只用单个 `<script>` 标签、无需模块加载器时可使用它。
- 源码文件为 TypeScript ESM 模块，使用具名导出。
- `src/ucoco.global.ts` 从四个领域 barrel（`CoreExports`、`UIExports`、`ComponentsExports`、`PhysicsExports`）聚合具名导出。不存在 `globalThis.cc`、`window.cc` 或默认导出。`u.use(plugin)` 可在运行时注册可选模块。

从 script 标签与 `moduleConfig.json` 加载方式迁移为 ESM 导入：完整 API 均在 `u` 上，`src/ucoco.ts` 还提供了一小组可编辑的具名导出。

```js
import { u } from 'ucoco'
const { game, director, Scene, p } = u
```

## 命名空间改名

旧的全局命名空间现可通过 `u` 命名空间访问：

| 旧名称 | ucoco |
| --- | --- |
| `cc` | `u`（或在 `src/ucoco.ts` 中添加独立的具名导出） |
| `ccs` | `u.uStudio` |
| `ccui` | `u.uUI` |

## 已移除的编辑器资源与 native 层

以下已移除且无直接替代：

- Cocos Builder `.ccb/.ccbi` loader（`BuilderReader`、`*Loader`）。
- Cocos Studio JSON/timeline/action/scene loader（`ccs.load`）。
- GAF `.gaf/.gac` 运行时与查看器（`cc.gaf`）。
- JSB/native API（`jsb.*`）。
- `template/`、`moduleConfig.json`、`bower.json` 以及旧的 Ant/Closure/JSDoc 工具链。

可完全通过代码创建的运行时类保留：`uStudio.Armature`、`uStudio.ActionTimeline`、`uUI.*`、GUI 控件、EditBox 与 `pool`。

## 依赖与物理

- `io` 现基于 `socket.io-client@4`；服务端必须支持 v4 协议。
- Box2D 与 Chipmunk 全局对象已移除。物理使用命名空间上的 `u.planck`。
- Planck 内部使用米，而节点使用点。`PhysicsSprite` 通过 `PTMRatio` 应用默认 PTM 比例 32。
- 现有 `b2*` 或 `cp.*` 代码需按 planck 的 world、body、fixture 与 joint API 重写。

## 类型声明

TypeScript 用户通过包 `types` 字段获得 `dist/ucoco.d.ts` 生成的声明。遗留动态运行时部分仍回退为 `any`。

完整移除清单见[已移除 API](./appendix/removed-api.md)。
