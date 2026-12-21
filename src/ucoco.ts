// On-demand ESM entry: this file produces `dist/ucoco.js` + `dist/ucoco.d.ts`.
//
// `u` is the full namespace object: every engine symbol is reachable at runtime
// as `u.X`, including optional modules (`u.uUI`, `u.uStudio`, `u.planck`, `u.io`).
// Activate plugins with `u.use(...)`.
//
// TODO: The named exports below are only an EXAMPLE. Add or remove them to match
// what your app imports directly; everything else stays available on `u`.
// Keep optional modules on `u` rather than adding named exports for them.
export { u, use } from './core/uNamespace.js'

// Example named exports — customize this list per project.
export { Class, Node, Scene, Sprite, director, game, color, size, p, rect } from './ucoco.global.js'
