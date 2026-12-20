# 简介

ucoco 是从 Cocos2d-html5 v3.17 派生出的 Web-only、ESM-first 独立 JavaScript 运行时。它保留以代码为核心的场景图、动作系统、渲染器和 UI 运行时，同时移除编辑器导出链路与 native/JSB 层。

包最终只产出一个自包含 ESM 文件 `dist/ucoco.js`。npm 依赖会被内联进该文件，协议文本保存在 `licenses/`。

## 保留的能力

- Canvas 与 WebGL 渲染器。
- Node、Scene、Layer、Sprite、Label、动作、调度器、事件与缓存。
- 可纯代码创建和驱动的 `ccs`、`ccui`、旧 GUI 控件、Spine、EditBox 与对象池运行时。
- 由 ESM 命名导出支撑的兼容 `cc` 命名空间。

## 主要差异

- 不再提供 IIFE 产物、`template/`、`moduleConfig.json` 以及 Ant/Closure/JSDoc 工具链。
- 不再包含 Cocos Builder、Cocos Studio loader、GAF、JSB、vendored Box2D/Chipmunk 或 Socket.IO 2.x。
- 物理后端改为 `planck@1.x`，网络客户端改为 `socket.io-client@4`。

升级已有 Cocos2d-html5 项目前，请先阅读[迁移指南](./migration.md)。
