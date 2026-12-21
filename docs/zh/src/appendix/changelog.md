# 变更日志

本页汇总 ucoco 自身的变更。根目录的 `CHANGELOG.txt` 保留为上游历史归档。

## 当前代际

- Web-only 清理：移除 JSB/native API、pluginx、runtime loader 与不可达的 native 分支。
- 工具链：迁移到 bun + tsdown；移除 `template/`、`moduleConfig.json`、`bower.json` 及 Ant/Closure/JSDoc 工具链。
- 分发：单个 ESM 入口 `dist/ucoco.js` 与全量 IIFE 单脚本 `dist/ucoco.global.js`（挂载到 `window.u`）；不再提供默认导出与全局 `cc` 桥接。
- 移除：`extensions/spine/` 与 `cc.sp` 命名空间。
- 模块格式：源码全部转换为 ESM 命名导出；`src/RuntimeState.ts` 协调循环依赖与初始化顺序。
- 编辑器资产：移除 Cocos Builder、Cocos Studio loader 与 GAF 链路；保留可纯代码创建的运行时类。
- 依赖：vendored external 改为 `socket.io-client@4` 与 `planck@1.x`；协议文本保存在 `licenses/`。
- 类型：声明由 TypeScript 源码生成到 `dist/types/ucoco.d.ts`。
- 文档：新增 `docs/` 下的中英双语 mdBook，API 页面由 TSDoc 注释生成。
- 命名：`cc`、`ccs`、`ccui` 命名空间现为 `u`、`uStudio`、`uUI`；示例统一使用来自 `ucoco` 的 ESM 具名导入。

## 兼容基线

引擎版本字符串现为 `ucoco v0.0.0`，分发形态与部分运行时 API 已与上游 v3.17 有意不兼容。请将 ucoco 视为独立 fork 与独立发布线。
