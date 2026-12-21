import { math } from '../Utility.js'
import type { Matrix4Like, Matrix4StackLike } from '../Utility.js'

/**
 * Matrix stack implementation preserving the legacy `math.Matrix4Stack` instance API.
 */
class Matrix4StackImpl implements Matrix4StackLike {
    top: Matrix4Like | null
    stack: Matrix4Like[] | null
    lastUpdated: number
    _matrixPool: Matrix4Like[] | null = null

    constructor(top?: Matrix4Like | null, stack?: Matrix4Like[]) {
        this.top = top === undefined ? null : top
        this.stack = stack || []
        this.lastUpdated = 0
    }

    /**
 * Clears the stack and leaves no top matrix.
 */
    initialize(): void {
        if (this.stack) {
            this.stack.length = 0
        }
        this.top = null
    }

    /**
 * Pushes the stack, copying the given matrix as the new top.
 */
    push(item?: Matrix4Like): void {
        const top = item || this.top
        if (this.stack) {
            this.stack.push(top as Matrix4Like)
        }
        this.top = new math.Matrix4(top || undefined)
    }

    /**
 * Pops the stack, restoring the previous top.
 */
    pop(): void {
        if (this.stack) {
            this.top = this.stack.pop() || null
        }
    }

    /**
 * Frees resources held by the stack.
 */
    release(): void {
        this.stack = null
        this.top = null
        this._matrixPool = null
    }

    /**
 * Takes a matrix from the pool (legacy placeholder, currently unused).
 */
    _getFromPool(item: Matrix4Like): Matrix4Like {
        const pool = this._matrixPool
        if (!pool || pool.length === 0) {
            return new math.Matrix4(item)
        }
        const ret = pool.pop() as Matrix4Like
        ret.assignFrom(item)
        return ret
    }

    /**
 * Returns an object to the pool (legacy placeholder, currently unused).
 */
    _putInPool(matrix: Matrix4Like): void {
        if (!this._matrixPool) {
            this._matrixPool = []
        }
        this._matrixPool.push(matrix)
    }
}

/**
 * Exported constructor alias.
 */
export const km_mat4_stack = Matrix4StackImpl

/**
 * Compatibility helper: pushes the stack (legacy global entry).
 */
export function km_mat4_stack_push(stack: Matrix4StackLike, item?: Matrix4Like): void {
    if (stack.stack) {
        stack.stack.push(stack.top as Matrix4Like)
    }
    stack.top = new math.Matrix4(item)
}

/**
 * Compatibility helper: pops the stack (legacy global entry).
 */
export function km_mat4_stack_pop(stack: Matrix4StackLike, _pOut?: Matrix4Like | null): void {
    stack.top = stack.stack ? (stack.stack.pop() || null) : null
}

/**
 * Compatibility helper: frees the stack (legacy global entry).
 */
export function km_mat4_stack_release(stack: Matrix4StackLike): void {
    stack.stack = null
    stack.top = null
}

math.Matrix4Stack = Matrix4StackImpl
