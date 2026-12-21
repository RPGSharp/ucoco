# Build and Test

## Commands

```bash
bun install
bun run build        # tsdown -> dist/ucoco.js + ucoco.global.js (each with a .d.ts)
bun test             # artifact/source checks + type checks
bun run typecheck       # strict tsc over src/
bun run typecheck:tests # strict tsc over tests/ and tsdown.config.ts
bun run smoke           # Canvas and WebGL headless smoke tests
bun run docs:api     # regenerate API pages (offline; uses the translation cache)
bun run docs:translate # update the zh cache with an LLM (needs UCOCO_LLM_API_KEY)
bun run docs:build   # build English and Chinese mdBooks
bun run docs:check   # validate SUMMARY parity and local links
bun run docs:serve   # serve docs/site locally
```

Source TSDoc comments are English-only and are the single source of truth. English
API pages are generated directly from them. Chinese pages are produced from
`docs/i18n/zh-api-cache.json` (committed to git, so `docs:api` is reproducible
offline); cache misses fall back to English with a warning. Set
`UCOCO_LLM_API_KEY` (and optionally `UCOCO_LLM_BASE_URL` / `UCOCO_LLM_MODEL`)
then run `docs:translate` to incrementally fill missing translations.

`tsdown` bundles npm dependencies into both outputs. `tsdown.config.ts` emits
`dist/ucoco.js` + `dist/ucoco.d.ts` and `dist/ucoco.global.js` +
`dist/ucoco.global.d.ts`; the declarations are generated from the TypeScript
sources rather than hand-maintained, and both d.ts files describe the same
example export set from `src/ucoco.ts`.

## Smoke coverage

`tests/smoke.mjs` starts a local HTTP server and runs headless Chrome against both render modes. It checks:

- ESM named imports and the full IIFE `window.u` global script;
- `u.use()` plugin registration (chainable and idempotent);
- `planck` and `io` availability;
- absence of `cc.gaf` in the bundle;
- a planck world with `PhysicsSprite`, `PhysicsDebugNode` and `ColliderDetector`;
- at least one rendered frame without JavaScript errors.

## Documentation build

`docs/scripts/build-docs.mjs` copies `docs/theme/` into each language book, runs `mdbook build` for `en` and `zh`, and writes `docs/site/index.html` for language detection. The generated `docs/site/` directory is ignored by git.

mdBook is an external binary. Install it from the mdBook documentation before running `docs:build`.
