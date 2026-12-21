# u Core

The complete API is available on the `u` object, a named export that groups the full symbol set. It is not a global and not the default export. `src/ucoco.ts` exports a small example set of named exports that you can extend or trim to fit your app.

```js
import { u } from 'ucoco'
const { game, director, view, loader, sys, Class, p, size, rect, color } = u
```

## Application lifecycle

- `game`: configuration and lifecycle entry (`config`, `onStart`, `run`, `pause`, `resume`, `end`).
- `director`: scene control (`runScene`, `getRunningScene`, `setDisplayStats`).
- `view`: canvas and design-resolution settings.
- `loader`: resource loading.
- `sys`: platform information and Web-only compatibility shims.

## `Class`

`Class` is the classic Cocos class factory and is a package-level export:

```js
const Player = Class.extend({
  ctor() { this.hp = 100 },
  hit(amount) { this.hp -= amount },
})
```

## Common helpers

`p`, `size`, `rect` and `color` construct plain geometry and rendering values. `ENGINE_VERSION` reports the engine version (`ucoco v0.0.1`).

## Long-tail members

The `u` namespace object exposes roughly a thousand getters, all valid at runtime. Add a package-level named export in `src/ucoco.ts` for a symbol you want to import directly and type-check strictly.
