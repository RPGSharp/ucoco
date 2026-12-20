# 已移除 API

以下来自原始 Cocos2d-html5 / Cocos2d-x 文档的 API 在 ucoco 中不再可用。这里集中列出，便于明确规划升级工作。

| 移除范围 | 遗留符号 | 状态 |
| --- | --- | --- |
| Native / JSB | `jsb.*`、`cc.fileUtils`、AssetsManager、reflection API | 随 Web-only 目标移除 |
| Cocos Builder | `cc.BuilderReader`、`cc.NodeLoader`、`*Loader`、`cc.BuilderAnimationManager` | 已移除；不再加载 `.ccb/.ccbi` |
| Cocos Studio loader | `ccs.load`、JSON/exportjson/timeline/UI/action 解析器 | 已移除；运行时类保留 |
| GAF | `cc.gaf`、`CCGAFLoader`、`GAFAsset`、`GAFObject` | 随 `.gaf/.gac` 链路移除 |
| Box2D / Chipmunk | 全局 `Box2D`、全局 `cp`、`b2*` / `cp.*` 调用 | 已由 planck 替代 |
| Socket.IO 2.x | vendored `socket.io.min.js` | 已由 `socket.io-client@4` 替代 |
| 分发 | `dist/ucoco.iife.js`、script 标签启动方式 | 已移除；仅 ESM |
| 工程脚手架 | `template/`、`moduleConfig.json`、`bower.json` | 已移除 |
| 工具链 | Ant、Closure Compiler、JSDoc toolkit、`tools/` | 已移除；仅 bun + tsdown |

## 保留的运行时类

`ccs.Armature`、`ccs.Bone`、`ccs.ActionTimeline`、`ccs.Frame`、`ccs.TriggerObj`、`ccui.*`、旧 GUI 控件、Spine、EditBox、`cc.pool`、`cc.PhysicsSprite` 和 `cc.PhysicsDebugNode` 仍然保留，因为它们可以通过代码创建和驱动。

## 迁移判断规则

如果某个旧 API 必须依赖编辑器导出的资源文件才能初始化，请视为已移除。如果它可以从普通 JavaScript 对象构造，请先查阅对应 API 章节再判断是否可用。
