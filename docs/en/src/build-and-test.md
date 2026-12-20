# Build and Test

## Commands

```bash
bun install
bun run build        # tsdown -> dist/ucoco.js
bun test             # artifact/source checks + type checks
bun run smoke        # Canvas and WebGL headless smoke tests
bun run docs:build   # build English and Chinese mdBooks
bun run docs:check   # validate SUMMARY parity and local links
bun run docs:serve   # serve docs/site locally
```

`tsdown` bundles npm dependencies into one ESM file. `tsdown.config.js` keeps `dts: false` on purpose; declarations are maintained in `@types/`.

## Smoke coverage

`tests/smoke.mjs` starts a local HTTP server and runs headless Chrome against both render modes. It checks:

- the global `cc` bridge;
- `cc.planck` and `cc.io` availability;
- absence of `cc.gaf`;
- a planck world with `PhysicsSprite`, `PhysicsDebugNode` and `ColliderDetector`;
- at least one rendered frame without JavaScript errors.

## Documentation build

`docs/scripts/build-docs.mjs` copies `docs/theme/` into each language book, runs `mdbook build` for `en` and `zh`, and writes `docs/site/index.html` for language detection. The generated `docs/site/` directory is ignored by git.

mdBook is an external binary. Install it from the mdBook documentation before running `docs:build`.
