import { math } from './Utility.js'
import type { Mat4Like, Vec4Like } from './Utility.js'

/**
 * 4D vector implementation preserving the legacy `math.Vec4` instance and static API.
 */
class Vec4Impl implements Vec4Like {
    x: number
    y: number
    z: number
    w: number

    constructor(x?: Vec4Like | number, y?: number, z?: number, w?: number) {
        if (x && y === undefined) {
            this.x = (x as Vec4Like).x
            this.y = (x as Vec4Like).y
            this.z = (x as Vec4Like).z
            this.w = (x as Vec4Like).w
        } else {
            this.x = (x as number) || 0
            this.y = y || 0
            this.z = z || 0
            this.w = w || 0
        }
    }

    fill(x: Vec4Like | number, y?: number, z?: number, w?: number): void {
        if (x && y === undefined) {
            this.x = (x as Vec4Like).x
            this.y = (x as Vec4Like).y
            this.z = (x as Vec4Like).z
            this.w = (x as Vec4Like).w
        } else {
            this.x = x as number
            this.y = y as number
            this.z = z as number
            this.w = w as number
        }
    }

    add(vec?: Vec4Like): Vec4Like {
        if (!vec) return this
        this.x += vec.x
        this.y += vec.y
        this.z += vec.z
        this.w += vec.w
        return this
    }

    dot(vec: Vec4Like): number {
        return this.x * vec.x + this.y * vec.y + this.z * vec.z + this.w * vec.w
    }

    length(): number {
        return Math.sqrt(math.square(this.x) + math.square(this.y) + math.square(this.z) + math.square(this.w))
    }

    lengthSq(): number {
        return math.square(this.x) + math.square(this.y) + math.square(this.z) + math.square(this.w)
    }

    lerp(_vec: Vec4Like, _t: number): Vec4Like {
        // Not implemented in the legacy code; preserve the original behavior.
        return this
    }

    normalize(): Vec4Like {
        const l = 1.0 / this.length()
        this.x *= l
        this.y *= l
        this.z *= l
        this.w *= l
        return this
    }

    scale(s: number): Vec4Like {
        this.normalize()
        this.x *= s
        this.y *= s
        this.z *= s
        this.w *= s
        return this
    }

    subtract(vec: Vec4Like): void {
        this.x -= vec.x
        this.y -= vec.y
        this.z -= vec.z
        this.w -= vec.w
    }

    transform(mat4: Mat4Like): Vec4Like {
        const x = this.x
        const y = this.y
        const z = this.z
        const w = this.w
        const mat = mat4.mat
        this.x = x * mat[0] + y * mat[4] + z * mat[8] + w * mat[12]
        this.y = x * mat[1] + y * mat[5] + z * mat[9] + w * mat[13]
        this.z = x * mat[2] + y * mat[6] + z * mat[10] + w * mat[14]
        this.w = x * mat[3] + y * mat[7] + z * mat[11] + w * mat[15]
        return this
    }

    equals(vec: Vec4Like): boolean {
        const epsilon = math.EPSILON
        return this.x < vec.x + epsilon && this.x > vec.x - epsilon &&
            this.y < vec.y + epsilon && this.y > vec.y - epsilon &&
            this.z < vec.z + epsilon && this.z > vec.z - epsilon &&
            this.w < vec.w + epsilon && this.w > vec.w - epsilon
    }

    assignFrom(vec: Vec4Like): Vec4Like {
        this.x = vec.x
        this.y = vec.y
        this.z = vec.z
        this.w = vec.w
        return this
    }

    toTypeArray(): Float32Array {
        const arr = new Float32Array(4)
        arr[0] = this.x
        arr[1] = this.y
        arr[2] = this.z
        arr[3] = this.w
        return arr
    }

    static transformArray(vecArray: Vec4Like[], mat4: Mat4Like): Vec4Like[] {
        const result: Vec4Like[] = []
        for (const vec of vecArray) {
            const selected = new Vec4Impl(vec)
            selected.transform(mat4)
            result.push(selected)
        }
        return result
    }
}

/**
 * Exported alias of the 4D vector constructor.
 */
export const kmVec4 = Vec4Impl

math.Vec4 = Vec4Impl
