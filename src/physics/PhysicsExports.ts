// Physics domain barrel for the ucoco namespace; getter descriptors preserve lazy binding.

import { PhysicsSprite } from './uPhysicsSprite.js'
import { CONSTRAINT_COLOR, ColorForBody, DrawConstraint, DrawShape, PhysicsDebugNode, __convertVerts } from './uPhysicsDebugNode.js'
import './uPhysicsDebugNodeCanvasRenderCmd.js'
import './uPhysicsDebugNodeWebGLRenderCmd.js'
import './uPhysicsSpriteCanvasRenderCmd.js'
import './uPhysicsSpriteWebGLRenderCmd.js'
import * as planck from 'planck'

export { CONSTRAINT_COLOR, ColorForBody, DrawConstraint, DrawShape, PhysicsDebugNode, PhysicsSprite, __convertVerts, planck }

export default {
  get ["CONSTRAINT_COLOR"]() { return CONSTRAINT_COLOR },
  get ["ColorForBody"]() { return ColorForBody },
  get ["DrawConstraint"]() { return DrawConstraint },
  get ["DrawShape"]() { return DrawShape },
  get ["PhysicsDebugNode"]() { return PhysicsDebugNode },
  get ["PhysicsSprite"]() { return PhysicsSprite },
  get ["__convertVerts"]() { return __convertVerts },
  get ["planck"]() { return planck },
}
