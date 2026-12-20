import type {
  AudioEngine,
  BlendFunc,
  CocosAction,
  CocosLabel,
  CocosLayer,
  CocosNode,
  CocosScene,
  CocosScheduler,
  CocosSprite,
  Color,
  Director,
  Game,
  Loader,
  Point,
  Rect,
  Size,
  Sys,
  View,
} from './core.js'
import type { Ccui, Ccs, EditBox, Pool, Sp } from './extensions.js'
import type { IoFunction, PlanckModule } from './vendor.js'

export interface Cc {
  readonly Node: typeof CocosNode
  readonly Scene: typeof CocosScene
  readonly Layer: typeof CocosLayer
  readonly Sprite: typeof CocosSprite
  readonly Label: typeof CocosLabel
  readonly Action: typeof CocosAction
  readonly Scheduler: typeof CocosScheduler

  readonly game: Game
  readonly director: Director
  readonly view: View
  readonly loader: Loader
  readonly sys: Sys
  readonly audioEngine: AudioEngine

  readonly p: (x: number, y: number) => Point
  readonly size: (width: number, height: number) => Size
  readonly rect: (x: number, y: number, width: number, height: number) => Rect
  readonly color: (r: number, g: number, b: number, a?: number) => Color
  readonly blendFunc: (src: number, dst: number) => BlendFunc

  readonly ccs: Ccs
  readonly ccui: Ccui
  readonly sp: Sp
  readonly EditBox: typeof EditBox
  readonly PhysicsSprite: new (...args: any[]) => any
  readonly PhysicsDebugNode: new (...args: any[]) => any
  readonly pool: Pool
  readonly planck: PlanckModule
  readonly io: IoFunction

  readonly ENGINE_VERSION: string
  readonly COCOS2D_VERSION: string

  [key: string]: any
}
