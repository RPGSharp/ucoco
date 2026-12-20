# cc Core

`cc` is the default export and the compatibility namespace. It is created in `src/cc.js` by importing the ESM module graph and binding each symbol to `cc.xxx`.

## Application lifecycle

- `cc.game` / package export `game`: configuration and lifecycle entry (`config`, `onStart`, `run`, `pause`, `resume`, `end`).
- `cc.director` / package export `director`: scene control (`runScene`, `getRunningScene`, `setDisplayStats`).
- `cc.view` / package export `view`: canvas and design-resolution settings.
- `cc.loader` / package export `loader`: resource loading.
- `cc.sys` / package export `sys`: platform information and Web-only compatibility shims.

## `Class`

`Class` is the classic Cocos class factory and is also a package-level export:

```js
const Player = Class.extend({
  ctor() { this.hp = 100 },
  hit(amount) { this.hp -= amount },
})
```

## Common helpers

`cc.p`, `cc.size`, `cc.rect`, `cc.color` and `cc.blendFunc` construct plain geometry and rendering values. `cc.ENGINE_VERSION` reports the engine version used by smoke tests.

## Long-tail members

The compatibility object exposes roughly a thousand getters. They are valid at runtime, but only the commonly used subset is strongly typed. Use a package-level export when one exists.
