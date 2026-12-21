# API Reference Overview

The API follows the namespace grouping of the original Cocos2d-html5 documentation, renamed to ucoco conventions: `u` (core), `uStudio` (Cocos Studio runtime), `uUI` (Cocos GUI widgets) and a small set of standalone helpers. The `sp` namespace was removed together with `extensions/spine/`; the `jsb` namespace is not included because native/JSB support has been removed.

These chapters are a curated reference, not a mechanical copy of every legacy symbol page. They focus on APIs that can be created and driven entirely in code.

The signature-level [generated API reference](./generated/README.md) is derived from English TSDoc comments in the source. Chinese pages come from a committed translation cache; run `docs:translate` with an LLM API key to refresh it.

## Package exports

The full API is available on `u`; destructure the symbols you use. The small set
of named exports in `src/main.ts` is an editable example — add a named export
there when you want to import a symbol directly:

```js
import { u } from 'ucoco'
const { game, view, director, loader, sys, Class, planck } = u
```

The full legacy namespace is available as the named export `u`:

```js
import { u } from 'ucoco'
```

There is no `cc` export and nothing is installed on `globalThis` or `window`. UI widgets, Cocos Studio runtime classes and physics helpers live on the `u` namespace and can be activated with `u.use()`. The IIFE global build exposes the complete API.

## Types

The package `types` field points to `dist/types/ucoco.d.ts`, generated from the TypeScript sources. Where the legacy runtime remains dynamic, members fall back to `any`.
