# 已移除 API

以下来自原始 Cocos2d-html5 / Cocos2d-x 文档的 API 在 ucoco 中已不可用。此处列出是为了让升级可以有意识地规划。表中的旧 `cc.*` 名称指旧的全局命名空间，该命名空间已不存在。

| 移除区域 | 遗留符号 | 状态 |
| --- | --- | --- |
| Native / JSB | `jsb.*`、`cc.fileUtils`、AssetsManager、反射 API | 随 Web-only 目标移除 |
| Cocos Builder | `cc.BuilderReader`、`cc.NodeLoader`、`*Loader`、`cc.BuilderAnimationManager` | 已移除；无 `.ccb/.ccbi` loader |
| Cocos Studio loader | `ccs.load`、JSON/exportjson/timeline/UI/action 解析器 | 已移除；运行时类保留 |
| GAF | `cc.gaf`、`CCGAFLoader`、`GAFAsset`、`GAFObject` | 随 `.gaf/.gac` 链路移除 |
| Spine | `cc.sp`、`sp.Skeleton`、`sp.SkeletonAnimation` | 随 `extensions/spine/` 移除 |
| 全局桥 | `globalThis.cc`、`window.cc`、默认导出 | 已移除；仅 ESM 具名导入 |
| Box2D / Chipmunk | 全局 `Box2D`、全局 `cp`、`b2*` / `cp.*` 调用 | 由 planck 取代 |
| Socket.IO 2.x | vendored 的 `socket.io.min.js` | 由 `socket.io-client@4` 取代 |
| 分发形态 | `dist/ucoco.iife.js`、script 标签引导 | 由 `dist/ucoco.global.js`（挂载到 `window.u` 的 IIFE）取代，与 ESM 入口并存 |
| 工程脚手架 | `template/`、`moduleConfig.json`、`bower.json` | 已移除 |
| 工具链 | Ant、Closure Compiler、JSDoc 工具集、`tools/` | 已移除；仅 bun + tsdown |

## 保留的运行时类

`uStudio.Armature`、`uStudio.Bone`、`uStudio.ActionTimeline`、`uStudio.Frame`、`uStudio.TriggerObj`、`uUI.*`、遗留 GUI 控件、EditBox、`pool`、`PhysicsSprite` 与 `PhysicsDebugNode` 因可完全通过代码创建和驱动而保留。

## 迁移规则

若某个旧 API 需要编辑器导出的资源文件才能初始化，视为已移除。若它可由纯 JavaScript 对象构造，请先查阅对应 API 章节再判断其是否消失。
