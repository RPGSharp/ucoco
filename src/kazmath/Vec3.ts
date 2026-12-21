import { math } from './Utility.js'
import type { Mat4Like, Vec3Like, Vec4Like } from './Utility.js'

/**
 * 3D vector implementation preserving the legacy `math.Vec3` instance and static API.
 */
class Vec3Impl implements Vec3Like {
    x: number
    y: number
    z: number

    constructor(x?: Vec3Like | number, y?: number, z?: number) {
        if (x && y === undefined) {
            this.x = (x as Vec3Like).x
            this.y = (x as Vec3Like).y
            this.z = (x as Vec3Like).z
        } else {
            this.x = (x as number) || 0
            this.y = y || 0
            this.z = z || 0
        }
    }

    fill(x: Vec3Like | number, y?: number, z?: number): Vec3Like {
        if (x && y === undefined) {
            this.x = (x as Vec3Like).x
            this.y = (x as Vec3Like).y
            this.z = (x as Vec3Like).z
        } else {
            this.x = x as number
            this.y = y as number
            this.z = z as number
        }
        return this
    }

    length(): number {
        return Math.sqrt(math.square(this.x) + math.square(this.y) + math.square(this.z))
    }

    lengthSq(): number {
        return math.square(this.x) + math.square(this.y) + math.square(this.z)
    }

    normalize(): Vec3Like {
        const l = 1.0 / this.length()
        this.x *= l
        this.y *= l
        this.z *= l
        return this
    }

    cross(vec: Vec3Like): Vec3Like {
        const x = this.x
        const y = this.y
        const z = this.z
        this.x = (y * vec.z) - (z * vec.y)
        this.y = (z * vec.x) - (x * vec.z)
        this.z = (x * vec.y) - (y * vec.x)
        return this
    }

    dot(vec: Vec3Like): number {
        return this.x * vec.x + this.y * vec.y + this.z * vec.z
    }

    add(vec: Vec3Like): Vec3Like {
        this.x += vec.x
        this.y += vec.y
        this.z += vec.z
        return this
    }

    subtract(vec: Vec3Like): Vec3Like {
        this.x -= vec.x
        this.y -= vec.y
        this.z -= vec.z
        return this
    }

    transform(mat4: Mat4Like): Vec3Like {
        const x = this.x
        const y = this.y
        const z = this.z
        const mat = mat4.mat
        this.x = x * mat[0] + y * mat[4] + z * mat[8] + mat[12]
        this.y = x * mat[1] + y * mat[5] + z * mat[9] + mat[13]
        this.z = x * mat[2] + y * mat[6] + z * mat[10] + mat[14]
        return this
    }

    transformNormal(mat4: Mat4Like): Vec3Like {
        const x = this.x
        const y = this.y
        const z = this.z
        const mat = mat4.mat
        this.x = x * mat[0] + y * mat[4] + z * mat[8]
        this.y = x * mat[1] + y * mat[5] + z * mat[9]
        this.z = x * mat[2] + y * mat[6] + z * mat[10]
        return this
    }

    transformCoord(mat4: Mat4Like): Vec3Like {
        const v = new math.Vec4(this.x, this.y, this.z, 1.0)
        v.transform(mat4)
        this.x = v.x / v.w
        this.y = v.y / v.w
        this.z = v.z / v.w
        return this
    }

    scale(s: number): Vec3Like {
        this.x *= s
        this.y *= s
        this.z *= s
        return this
    }

    equals(vec: Vec3Like): boolean {
        const epsilon = math.EPSILON
        return this.x < vec.x + epsilon && this.x > vec.x - epsilon &&
            this.y < vec.y + epsilon && this.y > vec.y - epsilon &&
            this.z < vec.z + epsilon && this.z > vec.z - epsilon
    }

    inverseTransform(mat4: Mat4Like): Vec3Like {
        const mat = mat4.mat
        const v1 = new Vec3Impl(this.x - mat[12], this.y - mat[13], this.z - mat[14])
        this.x = v1.x * mat[0] + v1.y * mat[1] + v1.z * mat[2]
        this.y = v1.x * mat[4] + v1.y * mat[5] + v1.z * mat[6]
        this.z = v1.x * mat[8] + v1.y * mat[9] + v1.z * mat[10]
        return this
    }

    inverseTransformNormal(mat4: Mat4Like): Vec3Like {
        const x = this.x
        const y = this.y
        const z = this.z
        const mat = mat4.mat
        this.x = x * mat[0] + y * mat[1] + z * mat[2]
        this.y = x * mat[4] + y * mat[5] + z * mat[6]
        this.z = x * mat[8] + y * mat[9] + z * mat[10]
        return this
    }

    assignFrom(vec?: Vec3Like): Vec3Like {
        if (!vec) return this
        this.x = vec.x
        this.y = vec.y
        this.z = vec.z
        return this
    }

    toTypeArray(): Float32Array {
        const arr = new Float32Array(3)
        arr[0] = this.x
        arr[1] = this.y
        arr[2] = this.z
        return arr
    }

    static zero(vec: Vec3Like): Vec3Like {
        vec.x = vec.y = vec.z = 0.0
        return vec
    }
}

/**
 * Exported alias of the 3D vector constructor.
 */
export const kmVec3 = Vec3Impl

math.Vec3 = Vec3Impl
math.vec3 = (x?: Vec3Like | number, y?: number, z?: number): Vec3Like => new Vec3Impl(x, y, z)
