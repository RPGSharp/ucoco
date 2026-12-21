# 源码映射

参考文档按源码目录对符号分组。下表把源码区域映射到阶段 3 重排后的运行时导出区域。

| 源码路径 | 命名空间 / 符号 |
| --- | --- |
| `src/core/`、`src/actions/`、`src/actions3d/`、`src/labels/`、`src/menus/`、`src/particle/`、`src/shape-nodes/`、`src/tilemap/`、`src/transitions/` | 核心节点、director、scheduler、动作与绘制 |
| `src/physics/` | `PhysicsSprite`、`PhysicsDebugNode`、planck 辅助对象 |
| `src/audio/` | `audioEngine` |
| `src/ui/bases/` | `uUI` 控件运行时（`ucoco` 的 `uUI`） |
| `src/ui/gui/` | 遗留 `Control*`、`ScrollView`、`TableView` |
| `src/ui/editbox/` | `EditBox`、`EditBoxDelegate` |
| `src/components/ustudio/` | `uStudio` 运行时类（`ucoco` 的 `uStudio`） |
| `src/components/pool/` | `pool` |
| `src/components/uBoot.ts`、`src/components/uDebugger.ts` | 启动与调试生命周期辅助对象 |
| `src/ucoco.global.ts` | 供 IIFE global 构建使用的全量聚合入口（无全局桥） |

以 `CC` 开头的文件名改为小写 `u` 前缀（例如 `CCNode.js` → `uNode.ts`）。其他导出名保持不变，例外是 `cc` → `u`、`ccs` → `uStudio`、`ccui` → `uUI`。

已移除的源码区域包括 `extensions/ccb-reader/`、`extensions/cocostudio/loader/`、`extensions/spine/`、`external/gaf/`、`external/box2d/`、`external/chipmunk/` 与 `external/socketio/`。
