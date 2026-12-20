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
bun run build        # generate dist/ucoco.js
bun test             # artifact/source checks and TypeScript checks
bun run smoke        # headless Chrome smoke test for Canvas and WebGL
bun run dev          # watch build
```

Artifacts:

- `dist/ucoco.js` — self-contained ESM library entry.
- `@types/index.d.ts` — hand-maintained TypeScript declarations.

Source files under `cocos2d/` and `extensions/` are ESM modules with named
exports. `src/cc.js` imports the full module graph, binds the legacy namespace
onto `cc.xxx`, and is the single compatibility layer. Loading the ESM entry also
sets `globalThis.cc` and `window.cc`.

Recommended usage:

```js
import cc, { game, director, planck } from 'ucoco'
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

- Dependencies are bundled into `dist/ucoco.js`; license texts are kept in
  `licenses/`.
- `socket.io-client@4` supplies `cc.io`; servers must speak the Socket.IO v4
  protocol.
- `planck@1.x` replaces vendored Box2D/Chipmunk and is available as `cc.planck`
  and as a package-level `planck` export.
- Runtime capabilities that can be created entirely in code remain available,
  including `ccs` armature/timeline/trigger, `ccui`, legacy GUI controls,
  `spine`, `editbox`, `cc.pool`, physics sprites and debug nodes.
- Legacy editor-asset loaders have been removed: Cocos Builder `.ccb/.ccbi`,
  Cocos Studio JSON/timeline loading, and GAF `.gaf/.gac`.
- There is no IIFE build, no `template/`, no `moduleConfig.json`, no JSB/native
  support, and no IE9-era browser compatibility.

License
-------

MIT. See [LICENSE](./LICENSE) and the third-party texts in `licenses/`.
