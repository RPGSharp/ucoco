import { Class } from '../../../core/platform/uClass.js'
import type { ClassConstructor } from '../../../core/platform/uClass.js'
import { Node } from '../../../core/base-nodes/uNode.js'
import { ProtectedNode } from '../base-classes/uProtectedNode.js'

/**
 * Type of the Cocos UI namespace. Core members are declared explicitly; other widget classes are attached dynamically via the index signature.
 */
export interface UUI {
    [key: string]: any
    Class: ClassConstructor
    Node: ClassConstructor
    ProtectedNode: ClassConstructor
    cocosGUIVersion: string
}

/**
 * The Cocos UI namespace.
 */
export const uUI: UUI = {} as UUI

// The following class declarations exist for jsDoc compatibility; real classes are attached by module side effects.
uUI.Class = uUI.Class || Class
uUI.Class.extend = uUI.Class.extend || Class.extend

uUI.Node = uUI.Node || Node
uUI.Node.extend = uUI.Node.extend || Node.extend

uUI.ProtectedNode = uUI.ProtectedNode || ProtectedNode
uUI.ProtectedNode.extend = uUI.ProtectedNode.extend || ProtectedNode.extend

uUI.cocosGUIVersion = 'CocosGUI v1.0.0.0'

/**
 * Install hook for u.use(uUI): attach the UI namespace to u.UI.
 * Members are attached to uUI by module side effects; this only establishes the reference.
 */
uUI.install = function (u: any) {
  u.UI = uUI
  return u
}
