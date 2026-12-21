# Changelog

This page summarizes ucoco-specific changes. `CHANGELOG.txt` in the repository root is retained as the upstream historical archive.

## Current generation

- Web-only cleanup: removed JSB/native APIs, pluginx, runtime loader and unreachable native branches.
- Tooling: migrated to bun + tsdown; removed `template/`, `moduleConfig.json`, `bower.json`, Ant/Closure/JSDoc tooling.
- Distribution: a single ESM entry `dist/ucoco.js` and a full IIFE single-script `dist/ucoco.global.js` bound to `window.u`; no default export and no global `cc` bridge.
- Removed: `extensions/spine/` and the `cc.sp` namespace.
- Module format: all source files convert to ESM named exports; `src/RuntimeState.ts` coordinates circular initialization.
- Editor assets: removed Cocos Builder, Cocos Studio loader and GAF pipelines; kept code-created runtime classes.
- Dependencies: vendored externals replaced by `socket.io-client@4` and `planck@1.x`; licenses stored in `licenses/`.
- Types: declarations are generated from the TypeScript sources into `dist/types/ucoco.d.ts`.
- Documentation: added bilingual mdBook under `docs/`, with API chapters generated from TSDoc comments.
- Naming: the `cc`, `ccs` and `ccui` namespaces are now `u`, `uStudio` and `uUI`; examples use ESM named imports from `ucoco`.

## Compatibility baseline

The engine version string is now `ucoco v0.0.0`, and the distribution and several runtime APIs are intentionally incompatible with upstream v3.17. Treat ucoco as a separate fork with its own release line.
