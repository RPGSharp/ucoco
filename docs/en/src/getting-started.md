# Getting Started

## Install

```bash
bun install
bun run build
```

The build produces `dist/ucoco.js` and its sourcemap. TypeScript declarations are hand-maintained under `@types/` and exposed through the package `types` field.

## Use as an ESM module

```js
import cc, { game, director, planck } from 'ucoco'

game.config = {
  id: 'gameCanvas',
  width: 800,
  height: 480,
  renderMode: 0, // 0 = Canvas, 1 = WebGL
}

game.onStart = () => {
  const scene = new cc.Scene()
  const layer = new cc.LayerColor(cc.color(40, 40, 40, 255))
  scene.addChild(layer)
  director.runScene(scene)
}

game.run()
```

Loading the ESM entry also sets `globalThis.cc` and `window.cc`, so legacy code that expects a global `cc` can continue to run after the module is imported.

## Runtime requirements

ucoco targets modern browsers through the `es2015` build target. Legacy IE9-era support and native JS-Binding Engine compatibility are not part of this project.

For a complete upgrade checklist, see [Migration Guide](./migration.md).
