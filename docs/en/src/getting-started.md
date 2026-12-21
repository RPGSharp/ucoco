# Getting Started

## Install

```bash
bun install
bun run build
```

The build produces a single self-contained ESM entry, `dist/ucoco.js`, and a full IIFE single-script build, `dist/ucoco.global.js`. Each entry has a same-named `.d.ts` (`dist/ucoco.d.ts` and `dist/ucoco.global.d.ts`) generated from the TS sources; both declarations describe the same example export set.

## Use as an ESM module

The complete API is available on the `u` namespace, and `src/ucoco.ts` provides a
small, editable set of named exports as an example. There is no default export and
no global object. Destructure from `u` for full access, or add named exports to
`src/ucoco.ts` for the symbols your app imports directly.

```js
import { u } from 'ucoco'
const { game, director, Scene, LayerColor, color } = u

game.config = {
  id: 'gameCanvas',
  width: 800,
  height: 480,
  renderMode: 0, // 0 = Canvas, 1 = WebGL
}

game.onStart = () => {
  const scene = new Scene()
  const layer = new LayerColor(color(40, 40, 40, 255))
  scene.addChild(layer)
  director.runScene(scene)
}

game.run()
```

If you need the full legacy namespace, import `u` explicitly — it is an ordinary named export, not a global:

```js
import { u } from 'ucoco'
const scene = new u.Scene()
```

## UI, Studio and physics

UI widgets, Cocos Studio runtime classes and physics helpers live on the `u` namespace (activate with `u.use()`):

```js
import { u, use } from 'ucoco'
use(u.uUI)
use(u.uStudio)
// u.planck and u.PhysicsSprite are also available
```

## Runtime requirements

ucoco targets modern browsers through the `es2015` build target. Legacy IE9-era support and native JS-Binding Engine compatibility are not part of this project.

For a complete upgrade checklist, see [Migration Guide](./migration.md).
