# 简介

ucoco 是一个从 Cocos2d-html5 v3.17 派生、以 Web 为唯一目标、以 ESM 为优先的独立 JavaScript 运行时。它保留以代码为先的场景图、动作系统、渲染器与 UI 运行时，同时移除编辑器导出链路与 native/JSB 层。

包提供一个自包含的 ESM 入口 `dist/ucoco.js`，以及全量 IIFE 单脚本 `dist/ucoco.global.js`。npm 依赖被打进产物，协议文本保存在 `licenses/`。

## 保留内容

- Canvas 与 WebGL 渲染器。
- Node、Scene、Layer、Sprite、Label、动作、scheduler、事件与缓存。
- 可代码创建的 `uStudio`、`uUI`、遗留 GUI 控件、EditBox 与对象池运行时。
- 提供 ESM 具名导出与全量 IIFE 单脚本产物；没有默认导出。IIFE 脚本将 API 暴露在 `window.u` 上。

## 差异

- 无 `template/`、无 `moduleConfig.json`、无 Ant/Closure/JSDoc 工具链。
- 无 Cocos Builder、Cocos Studio loader、GAF、JSB、vendored Box2D/Chipmunk 或 Socket.IO 2.x。
- 物理使用 `planck@1.x`；网络使用 `socket.io-client@4`。
- 旧的 `cc`、`ccs`、`ccui` 命名空间现为 `u`、`uStudio`、`uUI`。

升级现有 Cocos2d-html5 代码库前，请先阅读[迁移指南](./migration.md)。
