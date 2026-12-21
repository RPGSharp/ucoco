// Shared namespace object and plugin installer used by both the full and core entries.
import coreGetters from './CoreExports.js'
import uiGetters from '../ui/UIExports.js'
import componentsGetters from '../components/ComponentsExports.js'
import physicsGetters from '../physics/PhysicsExports.js'

/** Namespace object with lazy getters for every exported symbol. */
export const u = {} as typeof coreGetters & typeof uiGetters & typeof componentsGetters & typeof physicsGetters
for (const source of [coreGetters, uiGetters, componentsGetters, physicsGetters]) {
  for (const key of Object.keys(source)) {
    Object.defineProperty(u, key, Object.getOwnPropertyDescriptor(source, key)!)
  }
}

const installedPlugins = new Set<unknown>()

/** Install a plugin (Vue-style); idempotent and chainable. */
export function use(plugin: any, ...options: any[]): any {
  if (!plugin || installedPlugins.has(plugin)) return u
  installedPlugins.add(plugin)
  if (typeof plugin.install === 'function') plugin.install(u, ...options)
  else if (typeof plugin === 'function') plugin(u, ...options)
  return u
}

;(u as any).use = use
