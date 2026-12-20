# Introduction

ucoco is a Web-only, ESM-first standalone JavaScript runtime derived from Cocos2d-html5 v3.17. It keeps the code-first scene graph, action system, renderer and UI runtime, while removing editor-export pipelines and native/JSB layers.

The package ships one self-contained ESM file, `dist/ucoco.js`. npm dependencies are bundled into that file; their license texts are kept in `licenses/`.

## What is kept

- Canvas and WebGL renderers.
- Node, Scene, Layer, Sprite, Label, actions, schedulers, events and caches.
- Code-created `ccs`, `ccui`, legacy GUI controls, Spine, EditBox and object pool runtimes.
- A compatibility `cc` namespace backed by named ESM exports.

## What is different

- No IIFE build, no `template/`, no `moduleConfig.json`, no Ant/Closure/JSDoc toolchain.
- No Cocos Builder, Cocos Studio loader, GAF, JSB, vendored Box2D/Chipmunk or Socket.IO 2.x.
- Physics uses `planck@1.x`; networking uses `socket.io-client@4`.

See [Migration Guide](./migration.md) before upgrading an existing Cocos2d-html5 codebase.
