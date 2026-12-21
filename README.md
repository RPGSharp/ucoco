ucoco
=====

ucoco is a Web-only, ESM-first standalone JavaScript library derived from
Cocos2d-html5 v3.17. It keeps the code-first scene graph, action system,
Canvas/WebGL renderers and runtime UI modules, while removing editor-export
pipelines and native/JSB layers.

Build
-----

```bash
bun install
bun run build        # generate dist/ucoco.js, ucoco.global.js and their .d.ts files
bun test             # artifact/source checks and TypeScript checks
bun run smoke        # headless Chrome smoke test for Canvas and WebGL
bun run dev          # watch build
```

Artifacts:

- `dist/ucoco.js` — ESM on-demand entry: a small set of example named exports plus the full `u` namespace.
- `dist/ucoco.d.ts` — declarations for the ESM entry, generated from TS sources.
- `dist/ucoco.global.js` — full IIFE single-script build; loading it exposes the
  complete 997-symbol API on `window.u` (Vue-style `<script>` usage).
- `dist/ucoco.global.d.ts` — declarations for the global build. Both d.ts files
  describe the same example export set (generated from `src/ucoco.ts`); the
  global JS runtime still exposes all 997 symbols on `u`.

Source files under `src/` are TypeScript ESM modules with named exports. The ESM
entry `src/ucoco.ts` exports the `u` namespace plus a small **example** list of
common named exports; it is intentionally a template — edit it to expose exactly
the symbols your project imports by name. Every symbol is always reachable at
runtime through `u` (e.g. `u.Node`, `u.uUI`, `u.planck`, `u.io`). The full IIFE
entry `src/ucoco.global.ts` aggregates all 997 symbols from four domain barrels
(`CoreExports`, `UIExports`, `ComponentsExports`, `PhysicsExports`). Each entry
produces a same-named `.js` + `.d.ts` pair. There is no default export. The former
`ccs` / `ccui` namespaces are now `uStudio` / `uUI`.

Two consumption styles:

```html
<!-- Global script: everything on window.u -->
<script src="/path/to/ucoco.global.js"></script>
<script>u.game.run(); u.use(u.uUI);</script>
```

```js
// ESM: the u namespace exposes the full API; named exports are only a convenience.
import { u } from 'ucoco'
// import { game, director } from 'ucoco' // add named exports you need in src/ucoco.ts
u.use(u.uUI) // registers uUI on u.UI; idempotent
const world = new u.planck.World({ gravity: u.planck.Vec2(0, -10) })
```

Documentation
-------------

The bilingual mdBook documentation lives in `docs/` and is built into
`docs/site/`:

```bash
bun run docs:build   # build English and Chinese books
bun run docs:check   # verify SUMMARY parity and local links
bun run docs:serve   # serve the built site on http://localhost:3000
```

mdBook is an external binary and must be available on `PATH` before running
`docs:build`. The browser docs support switching between English and Chinese at
the same chapter path.

Dependencies and compatibility
------------------------------

- Dependencies are bundled into both `dist/ucoco.js` and `dist/ucoco.global.js`;
  license texts are kept in `licenses/`.
- `socket.io-client@4` supplies `u.io`; servers must speak the Socket.IO v4
  protocol.
- `planck@1.x` replaces vendored Box2D/Chipmunk and is available as `u.planck`.
- Runtime capabilities that can be created entirely in code remain available,
  including `uStudio` armature/timeline/trigger, `uUI`, legacy GUI controls,
  `editbox`, `u.pool`, physics sprites and debug nodes.
- Legacy editor-asset loaders have been removed: Cocos Builder `.ccb/.ccbi`,
  Cocos Studio JSON/timeline loading, and GAF `.gaf/.gac`.
- There is no `template/`, no `moduleConfig.json`, no JSB/native support, and no
  IE9-era browser compatibility. Both a full IIFE global script and a core ESM entry
  are provided.

License
-------

MIT. See [LICENSE](./LICENSE) and the third-party texts in `licenses/`.
