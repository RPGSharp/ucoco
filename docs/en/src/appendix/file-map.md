# Source Map

The reference documentation grouped symbols by source directory. This table maps retained source areas to their runtime namespace.

| Source path | Namespace / symbols |
| --- | --- |
| `cocos2d/core/` | `cc` core nodes, director, scheduler, platform helpers |
| `cocos2d/actions/`, `cocos2d/actions3d/` | `cc.Action*` |
| `cocos2d/labels/`, `cocos2d/menus/`, `cocos2d/particle/` | `cc.Label*`, `cc.Menu*`, `cc.Particle*` |
| `cocos2d/shape-nodes/`, `cocos2d/tilemap/`, `cocos2d/transitions/` | drawing, TMX, transition classes |
| `cocos2d/physics/` | `cc.PhysicsSprite`, `cc.PhysicsDebugNode`, planck-backed helpers |
| `cocos2d/audio/` | `cc.audioEngine` |
| `extensions/ccui/` | `ccui.*` |
| `extensions/cocostudio/armature/` | `ccs.*` runtime classes |
| `extensions/gui/` | legacy `cc.Control*`, `cc.ScrollView`, `cc.TableView` |
| `extensions/spine/` | `sp.*` |
| `extensions/editbox/` | `cc.EditBox`, `cc.EditBoxDelegate` |
| `extensions/ccpool/` | `cc.pool` |
| `src/cc.js` | compatibility namespace and global bridge |

Removed source areas include `extensions/ccb-reader/`, `extensions/cocostudio/loader/`, `external/gaf/`, `external/box2d/`, `external/chipmunk/` and `external/socketio/`.
