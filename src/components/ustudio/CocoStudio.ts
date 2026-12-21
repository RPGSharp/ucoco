import { Class } from '../../core/platform/uClass.js'
import type { ClassConstructor } from '../../core/platform/uClass.js'
import { Node } from '../../core/base-nodes/uNode.js'
import { Sprite } from '../../core/sprites/uSprite.js'
import { Component } from './components/uComponent.js'

/**
 * Type of the CocosStudio namespace. Core members are declared explicitly; other runtime classes are attached dynamically via the index signature.
 */
export interface UStudio {
    [key: string]: any
    Class: ClassConstructor
    Node: ClassConstructor
    Sprite: ClassConstructor
    Component: ClassConstructor
    cocostudioVersion: string
}

/**
 * The main CocosStudio namespace.
 */
export const uStudio: UStudio = {} as UStudio

// The following class declarations exist for jsDoc compatibility; real classes are attached by module side effects.
uStudio.Class = uStudio.Class || Class
uStudio.Class.extend = uStudio.Class.extend || Class.extend

uStudio.Node = uStudio.Node || Node
uStudio.Node.extend = uStudio.Node.extend || Node.extend

uStudio.Sprite = uStudio.Sprite || Sprite
uStudio.Sprite.extend = uStudio.Sprite.extend || Sprite.extend

uStudio.Component = uStudio.Component || Component
uStudio.Component.extend = uStudio.Component.extend || Component.extend

uStudio.cocostudioVersion = 'v1.3.0.0'

/**
 * Install hook for u.use(uStudio): attach the Studio namespace to u.Studio.
 * Members are attached to uStudio by module side effects; this only establishes the reference.
 */
uStudio.install = function (u: any) {
  u.Studio = uStudio
  return u
}
