# 源码映射

参考文档按源码目录组织符号。下表把当前保留的源码区域映射到运行时命名空间。

| 源码路径 | 命名空间 / 符号 |
| --- | --- |
| `cocos2d/core/` | `cc` 核心节点、director、调度器、平台辅助 |
| `cocos2d/actions/`、`cocos2d/actions3d/` | `cc.Action*` |
| `cocos2d/labels/`、`cocos2d/menus/`、`cocos2d/particle/` | `cc.Label*`、`cc.Menu*`、`cc.Particle*` |
| `cocos2d/shape-nodes/`、`cocos2d/tilemap/`、`cocos2d/transitions/` | 绘制、TMX、转场类 |
| `cocos2d/physics/` | `cc.PhysicsSprite`、`cc.PhysicsDebugNode` 及 planck 辅助 |
| `cocos2d/audio/` | `cc.audioEngine` |
| `extensions/ccui/` | `ccui.*` |
| `extensions/cocostudio/armature/` | `ccs.*` 运行时类 |
| `extensions/gui/` | 旧 `cc.Control*`、`cc.ScrollView`、`cc.TableView` |
| `extensions/spine/` | `sp.*` |
| `extensions/editbox/` | `cc.EditBox`、`cc.EditBoxDelegate` |
| `extensions/ccpool/` | `cc.pool` |
| `src/cc.js` | 兼容命名空间与全局桥接 |

已移除的源码区域包括 `extensions/ccb-reader/`、`extensions/cocostudio/loader/`、`external/gaf/`、`external/box2d/`、`external/chipmunk/` 和 `external/socketio/`。
