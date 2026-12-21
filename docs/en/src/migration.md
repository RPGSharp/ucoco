# Migration Guide

ucoco is not a drop-in replacement for every Cocos2d-html5 v3.x setup. The following changes are breaking.

## Module format

- An ESM bundle (`dist/ucoco.js`) and a full IIFE single-script `dist/ucoco.global.js` are produced. The legacy `dist/ucoco.iife.js` name is gone.
- The IIFE script exposes the entire API on `window.u` (not the old `cc`). Use it when you want a single `<script>` tag with no module loader.
- Source files are TypeScript ESM modules with named exports.
- `src/ucoco.global.ts` aggregates named exports from four domain barrels (`CoreExports`, `UIExports`, `ComponentsExports`, `PhysicsExports`). There is no `globalThis.cc`, `window.cc` or default export. `u.use(plugin)` registers optional modules at runtime.

Move from script tags and `moduleConfig.json` loading to ESM imports. The full
API is on `u`; `src/ucoco.ts` also provides a small, editable set of named exports:

```js
import { u } from 'ucoco'
const { game, director, Scene, p } = u
```

## Renamed namespaces

The old global namespaces are now available on the `u` namespace:

| Legacy | ucoco |
| --- | --- |
| `cc` | `u` (or individual named exports added in `src/ucoco.ts`) |
| `ccs` | `u.uStudio` |
| `ccui` | `u.uUI` |

## Removed editor assets and native layers

The following are removed and have no direct replacement:

- Cocos Builder `.ccb/.ccbi` loaders (`BuilderReader`, `*Loader`).
- Cocos Studio JSON/timeline/action/scene loaders (`ccs.load`).
- GAF `.gaf/.gac` runtime and viewer (`cc.gaf`).
- JSB/native APIs (`jsb.*`).
- `template/`, `moduleConfig.json`, `bower.json` and the old Ant/Closure/JSDoc toolchain.

Runtime classes that can be created entirely in code remain: `uStudio.Armature`, `uStudio.ActionTimeline`, `uUI.*`, GUI controls, EditBox and `pool`.

## Dependencies and physics

- `io` now comes from `socket.io-client@4`; servers must support the v4 protocol.
- Box2D and Chipmunk globals are gone. Physics uses `planck`, exported at package level.
- Planck uses metres internally while nodes use points. `PhysicsSprite` applies a default PTM ratio of 32 through `PTMRatio`.
- Existing `b2*` or `cp.*` code must be rewritten against planck world, body, fixture and joint APIs.

## Type declarations

TypeScript users get generated declarations at `dist/ucoco.d.ts` through the package `types` field. Where the legacy runtime remains dynamic, members fall back to `any`.

See [Removed APIs](./appendix/removed-api.md) for the full removal list.
