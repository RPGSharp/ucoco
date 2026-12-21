# Removed APIs

The following APIs from the original Cocos2d-html5 / Cocos2d-x documentation are no longer available in ucoco. They are listed here so upgrades can be planned explicitly. Legacy `cc.*` names in this table refer to the old global namespace, which no longer exists.

| Removed area | Legacy symbols | Status |
| --- | --- | --- |
| Native / JSB | `jsb.*`, `cc.fileUtils`, AssetsManager, reflection APIs | Removed with the Web-only target |
| Cocos Builder | `cc.BuilderReader`, `cc.NodeLoader`, `*Loader`, `cc.BuilderAnimationManager` | Removed; no `.ccb/.ccbi` loader |
| Cocos Studio loader | `ccs.load`, JSON/exportjson/timeline/UI/action parsers | Removed; runtime classes remain |
| GAF | `cc.gaf`, `CCGAFLoader`, `GAFAsset`, `GAFObject` | Removed with `.gaf/.gac` pipeline |
| Spine | `cc.sp`, `sp.Skeleton`, `sp.SkeletonAnimation` | Removed with `extensions/spine/` |
| Global bridge | `globalThis.cc`, `window.cc`, default export | Removed; ESM named imports only |
| Box2D / Chipmunk | global `Box2D`, global `cp`, `b2*` / `cp.*` calls | Replaced by planck |
| Socket.IO 2.x | vendored `socket.io.min.js` | Replaced by `socket.io-client@4` |
| Distribution | `dist/ucoco.iife.js`, script-tag bootstrap | Replaced by `dist/ucoco.global.js` (IIFE on `window.u`) alongside the core ESM entry |
| Project scaffolding | `template/`, `moduleConfig.json`, `bower.json` | Removed |
| Toolchain | Ant, Closure Compiler, JSDoc toolkit, `tools/` | Removed; bun + tsdown only |

## Runtime classes that remain

`uStudio.Armature`, `uStudio.Bone`, `uStudio.ActionTimeline`, `uStudio.Frame`, `uStudio.TriggerObj`, `uUI.*`, legacy GUI controls, EditBox, `pool`, `PhysicsSprite` and `PhysicsDebugNode` remain because they can be created and driven in code.

## Migration rule

If an old API required an editor-exported asset file to initialize, treat it as removed. If it can be constructed from plain JavaScript objects, check the corresponding API chapter before assuming it is gone.
