// Shared namespace object and plugin installer used by both the on-demand and
// full aggregate entries.
import coreGetters from './CoreExports.js'
import uiGetters from '../ui/UIExports.js'
import componentsGetters from '../components/ComponentsExports.js'
import physicsGetters from '../physics/PhysicsExports.js'

type SymbolBag = typeof coreGetters & typeof uiGetters & typeof componentsGetters & typeof physicsGetters

/** Namespace object with lazy getters for every exported symbol, plus `use()`. */
export type UNamespace = SymbolBag & {
  use: (plugin: any, ...options: any[]) => UNamespace
}

/** Merge all domain getters into one namespace, guarding against key collisions. */
const u = {} as UNamespace
const seen = new Set<string>()
for (const source of [coreGetters, uiGetters, componentsGetters, physicsGetters]) {
  for (const key of Object.keys(source)) {
    if (seen.has(key)) throw new Error(`[ucoco] duplicate namespace export: ${key}`)
    seen.add(key)
    Object.defineProperty(u, key, Object.getOwnPropertyDescriptor(source, key)!)
  }
}

const installedPlugins = new Set<unknown>()
const installing = new Set<unknown>()

/** Install a plugin (Vue-style); idempotent, re-entrant safe, chainable. */
export function use(plugin: any, ...options: any[]): UNamespace {
  if (!plugin || installedPlugins.has(plugin) || installing.has(plugin)) return u
  installing.add(plugin)
  try {
    if (typeof plugin.install === 'function') plugin.install(u, ...options)
    else if (typeof plugin === 'function') plugin(u, ...options)
    installedPlugins.add(plugin)
  } finally {
    installing.delete(plugin)
  }
  return u
}

u.use = use

/** Dev-time integrity check: key render command classes must be attached. */
function assertRenderCommands(): void {
  const classes: Array<[string, any]> = [
    ['Node', u.Node],
    ['Sprite', u.Sprite],
    ['Layer', u.Layer],
    ['LayerColor', u.LayerColor],
  ]
  for (const [name, ctor] of classes) {
    if (!ctor) continue
    if (!ctor.CanvasRenderCmd || !ctor.WebGLRenderCmd) {
      throw new Error(`[ucoco] ${name} render commands are not attached`)
    }
  }
}

assertRenderCommands()

export { u }
