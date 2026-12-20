import type { CocosAction, CocosNode } from './core.js'

export declare class Armature extends CocosNode {
  name: string
  getBone(name: string): Bone | undefined
  getAnimation(): ArmatureAnimation
  setBody(body: unknown): void
  getShapeList(): unknown[]
}

export declare class Bone extends CocosNode {
  getName(): string
  getArmature(): Armature | null
}

export declare class ArmatureAnimation {
  play(name: string, loop?: boolean): void
  stop(): void
}

export declare class ActionTimeline extends CocosAction {}

export declare class ColliderDetector {
  static create(...args: any[]): ColliderDetector
  setActive(active: boolean): void
  setBody(body: unknown): void
  updateTransform(transform: unknown): void
}

export interface Ccs {
  Armature: typeof Armature
  Bone: typeof Bone
  ArmatureAnimation: typeof ArmatureAnimation
  ActionTimeline: typeof ActionTimeline
  ColliderDetector: typeof ColliderDetector
  TriggerObj: new (...args: any[]) => any
  [key: string]: any
}

export declare class Widget extends CocosNode {
  setEnabled(enabled: boolean): void
  isEnabled(): boolean
  setContentSize(size: { width: number; height: number }): void
}

export declare class Button extends Widget {
  setTitleText(text: string): void
  getTitleText(): string
}

export declare class Layout extends Widget {}

export declare class ScrollView extends Layout {
  scrollToPercentVertical(percent: number, time: number): void
}

export interface Ccui {
  Widget: typeof Widget
  Button: typeof Button
  Layout: typeof Layout
  ScrollView: typeof ScrollView
  [key: string]: any
}

export declare class Skeleton extends CocosNode {
  setAnimation(animationName: string, loop?: boolean): void
  setSkin(skinName: string): void
}

export interface Sp {
  Skeleton: typeof Skeleton
  [key: string]: any
}

export declare class EditBox extends CocosNode {
  setText(text: string): void
  getText(): string
}

export interface Pool {
  put(obj: any): void
  get(...args: any[]): any
  purge(): void
}
