# Introduction

ucoco is a Web-only, ESM-first standalone JavaScript runtime derived from Cocos2d-html5 v3.17. It keeps the code-first scene graph, action system, renderer and UI runtime, while removing editor-export pipelines and native/JSB layers.

The package ships one self-contained ESM entry, `dist/ucoco.js`, and a full IIFE single-script build, `dist/ucoco.global.js`. npm dependencies are bundled into the output; their license texts are kept in `licenses/`.

## What is kept

- Canvas and WebGL renderers.
- Node, Scene, Layer, Sprite, Label, actions, schedulers, events and caches.
- Code-created `uStudio`, `uUI`, legacy GUI controls, EditBox and object pool runtimes.
- ESM named exports and a full IIFE single-script build; no default export. The
  IIFE script exposes the API on `window.u`.

## What is different

- No `template/`, no `moduleConfig.json`, no Ant/Closure/JSDoc toolchain.
- No Cocos Builder, Cocos Studio loader, GAF, JSB, vendored Box2D/Chipmunk or Socket.IO 2.x.
- Physics uses `planck@1.x`; networking uses `socket.io-client@4`.
- The former `cc`, `ccs` and `ccui` namespaces are now `u`, `uStudio` and `uUI`.

See [Migration Guide](./migration.md) before upgrading an existing Cocos2d-html5 codebase.
