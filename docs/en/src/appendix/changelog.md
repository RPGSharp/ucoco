# Changelog

This page summarizes ucoco-specific changes. `CHANGELOG.txt` in the repository root is retained as the upstream historical archive.

## Current generation

- Web-only cleanup: removed JSB/native APIs, pluginx, runtime loader and unreachable native branches.
- Tooling: migrated to bun + tsdown; removed `template/`, `moduleConfig.json`, `bower.json`, Ant/Closure/JSDoc tooling.
- Distribution: ESM-only `dist/ucoco.js`; single global compatibility bridge in `src/cc.js`.
- Module format: all source files convert to ESM named exports; `src/runtime-state.js` coordinates circular initialization.
- Editor assets: removed Cocos Builder, Cocos Studio loader and GAF pipelines; kept code-created runtime classes.
- Dependencies: vendored externals replaced by `socket.io-client@4` and `planck@1.x`; licenses stored in `licenses/`.
- Types: added hand-maintained declarations under `@types/`.
- Documentation: added bilingual mdBook under `docs/`.

## Compatibility baseline

The engine version string remains `Cocos2d-JS v3.17`, but the distribution and several runtime APIs are intentionally incompatible with upstream v3.17. Treat ucoco as a separate fork with its own release line.
