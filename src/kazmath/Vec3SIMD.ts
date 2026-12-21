import { math } from './Utility.js'
import type { Mat4Like, Vec3Like } from './Utility.js'

/**
 * Shape of the SIMD methods attached to the Vec3 prototype.
 */
interface Vec3SIMDPrototype {
    transformCoordSIMD(mat4: Mat4Like): Vec3Like
}

const proto = math.Vec3.prototype as Vec3Like & Vec3SIMDPrototype

/**
 * Transforms coordinates with SIMD instructions and writes back to the current vector.
 */
proto.transformCoordSIMD = function (mat4: Mat4Like): Vec3Like {
    const vec = SIMD.float32x4(this.x, this.y, this.z, 0.0)
    const mat0 = SIMD.float32x4.load(mat4.mat, 0)
    const mat1 = SIMD.float32x4.load(mat4.mat, 4)
    const mat2 = SIMD.float32x4.load(mat4.mat, 8)
    const mat3 = SIMD.float32x4.load(mat4.mat, 12)

    let out = SIMD.float32x4.add(
        SIMD.float32x4.add(
            SIMD.float32x4.mul(mat0, SIMD.float32x4.swizzle(vec, 0, 0, 0, 0)),
            SIMD.float32x4.mul(mat1, SIMD.float32x4.swizzle(vec, 1, 1, 1, 1)),
        ),
        SIMD.float32x4.add(
            SIMD.float32x4.mul(mat2, SIMD.float32x4.swizzle(vec, 2, 2, 2, 2)),
            mat3,
        ),
    )
    out = SIMD.float32x4.div(out, SIMD.float32x4.swizzle(out, 3, 3, 3, 3))
    // SIMD lanes expose x/y/z as well; pass them to fill as in the legacy code.
    this.fill(out as unknown as Vec3Like)
    return this
}
