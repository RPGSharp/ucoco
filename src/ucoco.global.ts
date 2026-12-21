// Full aggregate entry: every named export plus the shared u namespace.
// Produces `dist/ucoco.global.js` (all 997 symbols bound to `window.u`).
// Its companion `dist/ucoco.global.d.ts` is generated from the on-demand
// `src/ucoco.ts` entry, so the two d.ts files describe the same example export set.
export * from './core/uNamespace.js'
export * from './core/CoreExports.js'
export * from './ui/UIExports.js'
export * from './components/ComponentsExports.js'
export * from './physics/PhysicsExports.js'
