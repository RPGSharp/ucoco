# API Reference Overview

The API follows the namespace grouping of the original Cocos2d-html5 documentation: `cc`, `ccs`, `ccui`, `sp` and a small set of standalone helpers. The `jsb` namespace is not included because native/JSB support has been removed.

These chapters are a curated reference, not a mechanical copy of every legacy symbol page. They focus on APIs that can be created and driven entirely in code.

## Package exports

```js
import cc, { game, view, director, loader, sys, Class, planck } from 'ucoco'
```

All other symbols remain available as properties of `cc`, including `cc.ccs`, `cc.ccui`, `cc.sp`, `cc.io`, `cc.EditBox` and `cc.pool`.

## Types

The package `types` field points to `@types/index.d.ts`. Core exports and common namespace members are declared precisely; long-tail `cc.*` members fall back to `any`.
