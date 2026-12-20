import type { Cc } from './cc.js'

export { Class, director, game, loader, sys, view } from './core.js'
export { planck } from './vendor.js'

export type {
  AudioEngine,
  BlendFunc,
  ClassConstructor,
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
  GameConfig,
  Loader,
  Point,
  Rect,
  Size,
  Sys,
  View,
} from './core.js'
export type { Cc } from './cc.js'
export type {
  ActionTimeline,
  Armature,
  ArmatureAnimation,
  Bone,
  Button,
  Ccui,
  Ccs,
  ColliderDetector,
  EditBox,
  Layout,
  Pool,
  ScrollView,
  Skeleton,
  Sp,
  Widget,
} from './extensions.js'
export type { IoFunction, PlanckModule } from './vendor.js'

declare const cc: Cc

export default cc
