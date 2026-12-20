export interface Point {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export interface Rect extends Point, Size {}

export interface Color {
  r: number
  g: number
  b: number
  a: number
}

export interface BlendFunc {
  src: number
  dst: number
}

export interface ClassConstructor {
  new (...args: any[]): any
  extend(methods: Record<string, any>): ClassConstructor
  create(...args: any[]): any
}

export declare const Class: ClassConstructor

export declare class CocosNode {
  constructor()
  x: number
  y: number
  width: number
  height: number
  addChild(child: CocosNode, localZOrder?: number, tag?: number): void
  removeChild(child: CocosNode, cleanup?: boolean): void
  removeFromParent(cleanup?: boolean): void
  getPosition(): Point
  setPosition(x: number | Point, y?: number): void
  getContentSize(): Size
  setContentSize(size: Size | number, height?: number): void
  getBoundingBox(): Rect
  scheduleUpdate(): void
  unscheduleUpdate(): void
  visit(parent?: CocosNode): void
}

export declare class CocosScene extends CocosNode {}
export declare class CocosLayer extends CocosNode {}

export declare class CocosSprite extends CocosNode {
  setTexture(texture: unknown): void
  setSpriteFrame(frame: unknown): void
}

export declare class CocosLabel extends CocosNode {
  setString(text: string): void
}

export declare class CocosAction {
  clone(): CocosAction
  reverse(): CocosAction
}

export declare class CocosScheduler {
  scheduleUpdate(target: unknown, priority?: number, paused?: boolean): void
  unscheduleUpdate(target: unknown): void
}

export interface GameConfig {
  id?: string
  width?: number
  height?: number
  renderMode?: number
  frameRate?: number
  [key: string]: unknown
}

export interface Game {
  config: GameConfig
  onStart: (() => void) | null
  run(): void
  pause(): void
  resume(): void
  end(): void
}

export interface Director {
  runScene(scene: CocosScene): void
  getRunningScene(): CocosScene | null
  setDisplayStats(display: boolean): void
}

export interface View {
  showStats: boolean
  setDesignResolutionSize(width: number, height: number, resolutionPolicy?: number): void
}

export interface Loader {
  load(
    resources: string | string[],
    onProgress?: (...args: any[]) => void,
    onComplete?: (...args: any[]) => void,
  ): void
}

export interface Sys {
  platform: string
  garbageCollect(): void
  restartVM(): void
}

export interface AudioEngine {
  playMusic(path: string, loop?: boolean): number
  stopMusic(): void
  playEffect(path: string, loop?: boolean): number
}
