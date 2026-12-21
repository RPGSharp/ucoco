import '../Vec3.js'
import '../Mat4.js'
import './Mat4Stack.js'
import { math } from '../Utility.js'
import type { Matrix4Like, Matrix4StackLike } from '../Utility.js'
import { director } from '../../components/uBoot.js'
import { degreesToRadians } from '../../core/platform/uMacro.js'

/**
 * kazmath matrix mode constants.
 */
export const KM_GL_MODELVIEW = 0x1700
export const KM_GL_PROJECTION = 0x1701
export const KM_GL_TEXTURE = 0x1702

/**
 * Matrix stack instances and the currently active stack.
 */
export let modelview_matrix_stack: Matrix4StackLike | null
export let projection_matrix_stack: Matrix4StackLike | null
export let texture_matrix_stack: Matrix4StackLike | null
export let current_stack: Matrix4StackLike | null

/**
 * Legacy compatibility export, always undefined.
 */
export const initialized = undefined

export let lazyInitialize: () => void
export let kmGLFreeAll: () => void
export let kmGLPushMatrix: () => void
export let kmGLPushMatrixWitMat4: (saveMat: Matrix4Like) => void
export let kmGLPopMatrix: () => void
export let kmGLMatrixMode: (mode: number) => void
export let kmGLLoadIdentity: () => void
export let kmGLLoadMatrix: (pIn: Matrix4Like) => void
export let kmGLMultMatrix: (pIn: Matrix4Like) => void
export let kmGLTranslatef: (x: number, y: number, z: number) => void
export let kmGLRotatef: (angle: number, x: number, y: number, z: number) => void
export let kmGLScalef: (x: number, y: number, z: number) => void
export let kmGLGetMatrix: (mode: number, pOut: Matrix4Like) => void

let isInitialized = false

modelview_matrix_stack = new math.Matrix4Stack()
projection_matrix_stack = new math.Matrix4Stack()
texture_matrix_stack = new math.Matrix4Stack()
current_stack = null

/**
 * Lazily initializes the three matrix stacks and pushes identity matrices.
 */
lazyInitialize = function (): void {
    if (!isInitialized) {
        const identity = new math.Matrix4()
        ;(modelview_matrix_stack as Matrix4StackLike).initialize()
        ;(projection_matrix_stack as Matrix4StackLike).initialize()
        ;(texture_matrix_stack as Matrix4StackLike).initialize()

        current_stack = modelview_matrix_stack
        isInitialized = true
        identity.identity()

        ;(modelview_matrix_stack as Matrix4StackLike).push(identity)
        ;(projection_matrix_stack as Matrix4StackLike).push(identity)
        ;(texture_matrix_stack as Matrix4StackLike).push(identity)
    }
}

lazyInitialize()

/**
 * Frees the three matrix stacks and resets state.
 */
kmGLFreeAll = function (): void {
    ;(modelview_matrix_stack as Matrix4StackLike).release()
    modelview_matrix_stack = null
    ;(projection_matrix_stack as Matrix4StackLike).release()
    projection_matrix_stack = null
    ;(texture_matrix_stack as Matrix4StackLike).release()
    texture_matrix_stack = null

    isInitialized = false
    current_stack = null
}

/**
 * Pushes a copy of the current stack top.
 */
kmGLPushMatrix = function (): void {
    const stack = current_stack as Matrix4StackLike
    stack.push(stack.top === null ? undefined : stack.top)
}

/**
 * Pushes the given matrix as the new stack top.
 */
kmGLPushMatrixWitMat4 = function (saveMat: Matrix4Like): void {
    const stack = current_stack as Matrix4StackLike
    if (stack.stack) {
        stack.stack.push(stack.top as Matrix4Like)
    }
    saveMat.assignFrom(stack.top as Matrix4Like)
    stack.top = saveMat
}

/**
 * Pops the stack top.
 */
kmGLPopMatrix = function (): void {
    const stack = current_stack as Matrix4StackLike
    stack.top = stack.stack ? (stack.stack.pop() || null) : null
}

/**
 * Switches the current matrix stack.
 */
kmGLMatrixMode = function (mode: number): void {
    switch (mode) {
        case KM_GL_MODELVIEW:
            current_stack = modelview_matrix_stack
            break
        case KM_GL_PROJECTION:
            current_stack = projection_matrix_stack
            break
        case KM_GL_TEXTURE:
            current_stack = texture_matrix_stack
            break
        default:
            throw new Error('Invalid matrix mode specified')
    }
    if (current_stack) {
        current_stack.lastUpdated = director.getTotalFrames()
    }
}

/**
 * Sets the current stack top to the identity matrix.
 */
kmGLLoadIdentity = function (): void {
    const stack = current_stack as Matrix4StackLike
    ;(stack.top as Matrix4Like).identity()
}

/**
 * Assigns the given matrix to the current stack top.
 */
kmGLLoadMatrix = function (pIn: Matrix4Like): void {
    const stack = current_stack as Matrix4StackLike
    ;(stack.top as Matrix4Like).assignFrom(pIn)
}

/**
 * Multiplies the current stack top by the given matrix.
 */
kmGLMultMatrix = function (pIn: Matrix4Like): void {
    const stack = current_stack as Matrix4StackLike
    ;(stack.top as Matrix4Like).multiply(pIn)
}

const tempMatrix = new math.Matrix4()
/**
 * Translates the current matrix.
 */
kmGLTranslatef = function (x: number, y: number, z: number): void {
    const translation = math.Matrix4.createByTranslation(x, y, z, tempMatrix)
    const stack = current_stack as Matrix4StackLike
    ;(stack.top as Matrix4Like).multiply(translation)
}

const tempVector3 = new math.Vec3()
/**
 * Rotates the current matrix.
 */
kmGLRotatef = function (angle: number, x: number, y: number, z: number): void {
    tempVector3.fill(x, y, z)
    const rotation = math.Matrix4.createByAxisAndAngle(tempVector3, degreesToRadians(angle), tempMatrix)
    const stack = current_stack as Matrix4StackLike
    ;(stack.top as Matrix4Like).multiply(rotation)
}

/**
 * Scales the current matrix.
 */
kmGLScalef = function (x: number, y: number, z: number): void {
    const scaling = math.Matrix4.createByScale(x, y, z, tempMatrix)
    const stack = current_stack as Matrix4StackLike
    ;(stack.top as Matrix4Like).multiply(scaling)
}

/**
 * Reads the top of the given matrix stack into pOut.
 */
kmGLGetMatrix = function (mode: number, pOut: Matrix4Like): void {
    switch (mode) {
        case KM_GL_MODELVIEW:
            pOut.assignFrom((modelview_matrix_stack as Matrix4StackLike).top as Matrix4Like)
            break
        case KM_GL_PROJECTION:
            pOut.assignFrom((projection_matrix_stack as Matrix4StackLike).top as Matrix4Like)
            break
        case KM_GL_TEXTURE:
            pOut.assignFrom((texture_matrix_stack as Matrix4StackLike).top as Matrix4Like)
            break
        default:
            throw new Error('Invalid matrix mode specified')
    }
}
