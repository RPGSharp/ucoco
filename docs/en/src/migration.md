# Migration Guide

ucoco is not a drop-in replacement for every Cocos2d-html5 v3.x setup. The following changes are breaking.

## Module format

- Only `dist/ucoco.js` is produced. `dist/ucoco.iife.js` no longer exists.
- Source files are ESM modules with named exports.
- `src/cc.js` is the single compatibility barrel. It binds named exports onto `cc.xxx` and writes `globalThis.cc` / `window.cc`.

Move from script tags and `moduleConfig.json` loading to:

```js
import cc, { game, director } from 'ucoco'
```

## Removed editor assets and native layers

The following are removed and have no direct replacement:

- Cocos Builder `.ccb/.ccbi` loaders (`BuilderReader`, `*Loader`).
- Cocos Studio JSON/timeline/action/scene loaders (`ccs.load`).
- GAF `.gaf/.gac` runtime and viewer (`cc.gaf`).
- JSB/native APIs (`jsb.*`).
- `template/`, `moduleConfig.json`, `bower.json` and the old Ant/Closure/JSDoc toolchain.

Runtime classes that can be created entirely in code remain: `ccs.Armature`, `ccs.ActionTimeline`, `ccui.*`, GUI controls, Spine, EditBox and `cc.pool`.

## Dependencies and physics

- `cc.io` now comes from `socket.io-client@4`; servers must support the v4 protocol.
- Box2D and Chipmunk globals are gone. Physics uses `cc.planck`, also exported as the package-level `planck`.
- Planck uses metres internally while nodes use points. `PhysicsSprite` applies a default PTM ratio of 32 through `PTMRatio`.
- Existing `b2*` or `cp.*` code must be rewritten against planck world, body, fixture and joint APIs.

## Type declarations

TypeScript users get `@types/index.d.ts` through the package `types` field. Core APIs are precisely declared; long-tail `cc.*` members are typed as `any` via an index signature.

See [Removed APIs](./appendix/removed-api.md) for the full removal list.
