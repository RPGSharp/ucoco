import { math } from './Utility.js'
import type { Mat4Like, Matrix4Like, Vec3Like } from './Utility.js'
import { log } from '../components/uDebugger.js'

/**
 * Shape of the SIMD methods attached to the Matrix4 prototype.
 */
interface Matrix4SIMDPrototype {
    inverseSIMD(): Matrix4Like
    isIdentitySIMD(): boolean
    transposeSIMD(): Matrix4Like
    multiplySIMD(mat4: Mat4Like): Matrix4Like
    getMat4MultiplyValueSIMD(mat4: Mat4Like): Matrix4Like
    assignFromSIMD(mat4: Mat4Like): Matrix4Like
    equalsSIMD(mat4: Mat4Like): boolean
    lookAtSIMD(eyeVec: Vec3Like, centerVec: Vec3Like, upVec: Vec3Like): Matrix4Like
}

type Matrix4WithSIMD = Matrix4Like & Matrix4SIMDPrototype

const proto = math.Matrix4.prototype as Matrix4WithSIMD

/**
 * Module-level SIMD inverse matrix entry.
 */
export function kmMat4InverseSIMD(pOut: Matrix4Like, pM: Matrix4Like): Matrix4Like {
    return pOut.assignFrom((pM as Matrix4WithSIMD).inverseSIMD())
}

/**
 * Inverts a matrix with SIMD instructions.
 */
proto.inverseSIMD = function (): Matrix4Like {
    const inv = new math.Matrix4()
    const src = this.mat
    const dest = inv.mat
    let src0: Float32x4
    let src1: Float32x4
    let src2: Float32x4
    let src3: Float32x4
    let row0: Float32x4
    let row1: Float32x4
    let row2: Float32x4
    let row3: Float32x4
    let tmp1: Float32x4
    let minor0: Float32x4
    let minor1: Float32x4
    let minor2: Float32x4
    let minor3: Float32x4
    let det: Float32x4

    // Load four rows and approximate a column-major transpose.
    src0 = SIMD.float32x4.load(src, 0)
    src1 = SIMD.float32x4.load(src, 4)
    src2 = SIMD.float32x4.load(src, 8)
    src3 = SIMD.float32x4.load(src, 12)

    tmp1 = SIMD.float32x4.shuffle(src0, src1, 0, 1, 4, 5)
    row1 = SIMD.float32x4.shuffle(src2, src3, 0, 1, 4, 5)
    row0 = SIMD.float32x4.shuffle(tmp1, row1, 0, 2, 4, 6)
    row1 = SIMD.float32x4.shuffle(row1, tmp1, 1, 3, 5, 7)

    tmp1 = SIMD.float32x4.shuffle(src0, src1, 2, 3, 6, 7)
    row3 = SIMD.float32x4.shuffle(src2, src3, 2, 3, 6, 7)
    row2 = SIMD.float32x4.shuffle(tmp1, row3, 0, 2, 4, 6)
    row3 = SIMD.float32x4.shuffle(row3, tmp1, 1, 3, 5, 7)

    tmp1 = SIMD.float32x4.mul(row2, row3)
    tmp1 = SIMD.float32x4.swizzle(tmp1, 1, 0, 3, 2)
    minor0 = SIMD.float32x4.mul(row1, tmp1)
    minor1 = SIMD.float32x4.mul(row0, tmp1)
    tmp1 = SIMD.float32x4.swizzle(tmp1, 2, 3, 0, 1)
    minor0 = SIMD.float32x4.sub(SIMD.float32x4.mul(row1, tmp1), minor0)
    minor1 = SIMD.float32x4.sub(SIMD.float32x4.mul(row0, tmp1), minor1)
    minor1 = SIMD.float32x4.swizzle(minor1, 2, 3, 0, 1)

    tmp1 = SIMD.float32x4.mul(row1, row2)
    tmp1 = SIMD.float32x4.swizzle(tmp1, 1, 0, 3, 2)
    minor0 = SIMD.float32x4.add(SIMD.float32x4.mul(row3, tmp1), minor0)
    minor3 = SIMD.float32x4.mul(row0, tmp1)
    tmp1 = SIMD.float32x4.swizzle(tmp1, 2, 3, 0, 1)
    minor0 = SIMD.float32x4.sub(minor0, SIMD.float32x4.mul(row3, tmp1))
    minor3 = SIMD.float32x4.sub(minor3, SIMD.float32x4.mul(row0, tmp1))
    minor3 = SIMD.float32x4.swizzle(minor3, 2, 3, 0, 1)

    tmp1 = SIMD.float32x4.mul(SIMD.float32x4.swizzle(row1, 2, 3, 0, 1), row3)
    tmp1 = SIMD.float32x4.swizzle(tmp1, 1, 0, 3, 2)
    row2 = SIMD.float32x4.swizzle(row2, 2, 3, 0, 1)
    minor0 = SIMD.float32x4.add(SIMD.float32x4.mul(row2, tmp1), minor0)
    minor2 = SIMD.float32x4.mul(row0, tmp1)
    tmp1 = SIMD.float32x4.swizzle(tmp1, 2, 3, 0, 1)
    minor0 = SIMD.float32x4.sub(minor0, SIMD.float32x4.mul(row2, tmp1))
    minor2 = SIMD.float32x4.sub(minor2, SIMD.float32x4.mul(row0, tmp1))
    minor2 = SIMD.float32x4.swizzle(minor2, 2, 3, 0, 1)

    tmp1 = SIMD.float32x4.mul(row0, row1)
    tmp1 = SIMD.float32x4.swizzle(tmp1, 1, 0, 3, 2)
    minor2 = SIMD.float32x4.add(SIMD.float32x4.mul(row3, tmp1), minor2)
    minor3 = SIMD.float32x4.sub(minor3, SIMD.float32x4.mul(row2, tmp1))
    tmp1 = SIMD.float32x4.swizzle(tmp1, 2, 3, 0, 1)
    minor2 = SIMD.float32x4.sub(minor2, SIMD.float32x4.mul(row3, tmp1))
    minor3 = SIMD.float32x4.sub(minor3, SIMD.float32x4.mul(row2, tmp1))

    tmp1 = SIMD.float32x4.mul(row0, row3)
    tmp1 = SIMD.float32x4.swizzle(tmp1, 1, 0, 3, 2)
    minor1 = SIMD.float32x4.sub(minor1, SIMD.float32x4.mul(row2, tmp1))
    minor2 = SIMD.float32x4.add(SIMD.float32x4.mul(row1, tmp1), minor2)
    tmp1 = SIMD.float32x4.swizzle(tmp1, 2, 3, 0, 1)
    minor1 = SIMD.float32x4.add(SIMD.float32x4.mul(row2, tmp1), minor1)
    minor2 = SIMD.float32x4.sub(minor2, SIMD.float32x4.mul(row1, tmp1))

    tmp1 = SIMD.float32x4.mul(row0, row2)
    tmp1 = SIMD.float32x4.swizzle(tmp1, 1, 0, 3, 2)
    minor1 = SIMD.float32x4.add(SIMD.float32x4.mul(row3, tmp1), minor1)
    minor3 = SIMD.float32x4.sub(minor3, SIMD.float32x4.mul(row1, tmp1))
    tmp1 = SIMD.float32x4.swizzle(tmp1, 2, 3, 0, 1)
    minor1 = SIMD.float32x4.sub(minor1, SIMD.float32x4.mul(row3, tmp1))
    minor3 = SIMD.float32x4.add(minor3, SIMD.float32x4.mul(row1, tmp1))

    // Compute the determinant and invert it with Newton iteration.
    det = SIMD.float32x4.mul(row0, minor0)
    det = SIMD.float32x4.add(SIMD.float32x4.swizzle(det, 2, 3, 0, 1), det)
    det = SIMD.float32x4.add(SIMD.float32x4.swizzle(det, 1, 0, 3, 2), det)
    tmp1 = SIMD.float32x4.reciprocalApproximation(det)
    det = SIMD.float32x4.sub(SIMD.float32x4.add(tmp1, tmp1), SIMD.float32x4.mul(det, SIMD.float32x4.mul(tmp1, tmp1)))
    det = SIMD.float32x4.swizzle(det, 0, 0, 0, 0)

    minor0 = SIMD.float32x4.mul(det, minor0)
    minor1 = SIMD.float32x4.mul(det, minor1)
    minor2 = SIMD.float32x4.mul(det, minor2)
    minor3 = SIMD.float32x4.mul(det, minor3)

    SIMD.float32x4.store(dest, 0, minor0)
    SIMD.float32x4.store(dest, 4, minor1)
    SIMD.float32x4.store(dest, 8, minor2)
    SIMD.float32x4.store(dest, 12, minor3)
    return inv
}

const identityMatrix = new math.Matrix4().identity()

/**
 * Checks for the identity matrix with SIMD instructions.
 */
proto.isIdentitySIMD = function (): boolean {
    let inx4 = SIMD.float32x4.load(this.mat, 0)
    let identityx4 = SIMD.float32x4.load(identityMatrix.mat, 0)
    let ret = SIMD.float32x4.equal(inx4, identityx4)
    if (ret.signMask === 0x00) return false

    inx4 = SIMD.float32x4.load(this.mat, 4)
    identityx4 = SIMD.float32x4.load(identityMatrix.mat, 4)
    ret = SIMD.float32x4.equal(inx4, identityx4)
    if (ret.signMask === 0x00) return false

    inx4 = SIMD.float32x4.load(this.mat, 8)
    identityx4 = SIMD.float32x4.load(identityMatrix.mat, 8)
    ret = SIMD.float32x4.equal(inx4, identityx4)
    if (ret.signMask === 0x00) return false

    inx4 = SIMD.float32x4.load(this.mat, 12)
    identityx4 = SIMD.float32x4.load(identityMatrix.mat, 12)
    ret = SIMD.float32x4.equal(inx4, identityx4)
    if (ret.signMask === 0x00) return false
    return true
}

/**
 * Transposes a matrix with SIMD instructions.
 */
proto.transposeSIMD = function (): Matrix4Like {
    const outArr = this.mat
    const inArr = this.mat
    const src0 = SIMD.float32x4.load(inArr, 0)
    const src1 = SIMD.float32x4.load(inArr, 4)
    const src2 = SIMD.float32x4.load(inArr, 8)
    const src3 = SIMD.float32x4.load(inArr, 12)

    let tmp01 = SIMD.float32x4.shuffle(src0, src1, 0, 1, 4, 5)
    let tmp23 = SIMD.float32x4.shuffle(src2, src3, 0, 1, 4, 5)
    const dst0 = SIMD.float32x4.shuffle(tmp01, tmp23, 0, 2, 4, 6)
    const dst1 = SIMD.float32x4.shuffle(tmp01, tmp23, 1, 3, 5, 7)

    tmp01 = SIMD.float32x4.shuffle(src0, src1, 2, 3, 6, 7)
    tmp23 = SIMD.float32x4.shuffle(src2, src3, 2, 3, 6, 7)
    const dst2 = SIMD.float32x4.shuffle(tmp01, tmp23, 0, 2, 4, 6)
    const dst3 = SIMD.float32x4.shuffle(tmp01, tmp23, 1, 3, 5, 7)

    SIMD.float32x4.store(outArr, 0, dst0)
    SIMD.float32x4.store(outArr, 4, dst1)
    SIMD.float32x4.store(outArr, 8, dst2)
    SIMD.float32x4.store(outArr, 12, dst3)
    return this
}

/**
 * Module-level SIMD matrix multiplication entry.
 */
export function kmMat4MultiplySIMD(pOut: Matrix4Like, pM1: Matrix4Like, pM2: Matrix4Like): Matrix4Like {
    const out = new math.Matrix4(pM1) as Matrix4WithSIMD
    return out.multiplySIMD(pM2)
}

/**
 * Multiplies matrices with SIMD instructions.
 */
proto.multiplySIMD = function (mat4: Mat4Like): Matrix4Like {
    const a = this.mat
    const b = mat4.mat
    const out = this.mat

    const a0 = SIMD.float32x4.load(a, 0)
    const a1 = SIMD.float32x4.load(a, 4)
    const a2 = SIMD.float32x4.load(a, 8)
    const a3 = SIMD.float32x4.load(a, 12)
    const b0 = SIMD.float32x4.load(b, 0)
    SIMD.float32x4.store(out, 0, SIMD.float32x4.add(
        SIMD.float32x4.mul(SIMD.float32x4.swizzle(b0, 0, 0, 0, 0), a0),
        SIMD.float32x4.add(
            SIMD.float32x4.mul(SIMD.float32x4.swizzle(b0, 1, 1, 1, 1), a1),
            SIMD.float32x4.add(
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b0, 2, 2, 2, 2), a2),
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b0, 3, 3, 3, 3), a3),
            ),
        ),
    ))
    const b1 = SIMD.float32x4.load(b, 4)
    SIMD.float32x4.store(out, 4, SIMD.float32x4.add(
        SIMD.float32x4.mul(SIMD.float32x4.swizzle(b1, 0, 0, 0, 0), a0),
        SIMD.float32x4.add(
            SIMD.float32x4.mul(SIMD.float32x4.swizzle(b1, 1, 1, 1, 1), a1),
            SIMD.float32x4.add(
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b1, 2, 2, 2, 2), a2),
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b1, 3, 3, 3, 3), a3),
            ),
        ),
    ))
    const b2 = SIMD.float32x4.load(b, 8)
    SIMD.float32x4.store(out, 8, SIMD.float32x4.add(
        SIMD.float32x4.mul(SIMD.float32x4.swizzle(b2, 0, 0, 0, 0), a0),
        SIMD.float32x4.add(
            SIMD.float32x4.mul(SIMD.float32x4.swizzle(b2, 1, 1, 1, 1), a1),
            SIMD.float32x4.add(
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b2, 2, 2, 2, 2), a2),
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b2, 3, 3, 3, 3), a3),
            ),
        ),
    ))
    const b3 = SIMD.float32x4.load(b, 12)
    SIMD.float32x4.store(out, 12, SIMD.float32x4.add(
        SIMD.float32x4.mul(SIMD.float32x4.swizzle(b3, 0, 0, 0, 0), a0),
        SIMD.float32x4.add(
            SIMD.float32x4.mul(SIMD.float32x4.swizzle(b3, 1, 1, 1, 1), a1),
            SIMD.float32x4.add(
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b3, 2, 2, 2, 2), a2),
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b3, 3, 3, 3, 3), a3),
            ),
        ),
    ))
    return this
}

/**
 * Module-level SIMD multiply-value entry: returns the product matrix.
 */
export function getMat4MultiplyValueSIMD(pM1: Mat4Like, pM2: Mat4Like): Matrix4Like {
    const mat = new math.Matrix4(pM1 as Matrix4Like) as Matrix4WithSIMD
    return mat.multiplySIMD(pM2 as Matrix4Like)
}

/**
 * Module-level SIMD assignment entry.
 */
export function kmMat4AssignSIMD(pOut: Matrix4Like, pIn: Matrix4Like): Matrix4Like {
    if (pOut === pIn) {
        log('kmMat4Assign(): pOut equals pIn')
        return pOut
    }
    return (pOut as Matrix4WithSIMD).assignFromSIMD(pIn)
}

/**
 * Assigns from the given matrix using SIMD instructions.
 */
proto.assignFromSIMD = function (mat4: Mat4Like): Matrix4Like {
    if (this === mat4) {
        log('mat.Matrix4.assignFrom(): mat4 equals current matrix')
        return this
    }
    const outArr = this.mat
    const inArr = mat4.mat
    SIMD.float32x4.store(outArr, 0, SIMD.float32x4.load(inArr, 0))
    SIMD.float32x4.store(outArr, 4, SIMD.float32x4.load(inArr, 4))
    SIMD.float32x4.store(outArr, 8, SIMD.float32x4.load(inArr, 8))
    SIMD.float32x4.store(outArr, 12, SIMD.float32x4.load(inArr, 12))
    return this
}

/**
 * Approximately compares matrices with SIMD instructions.
 */
proto.equalsSIMD = function (mat4: Mat4Like): boolean {
    if (this === mat4) {
        log('kmMat4AreEqual(): pMat1 and pMat2 are same object.')
        return true
    }
    let m10 = SIMD.float32x4.load(this.mat, 0)
    let m20 = SIMD.float32x4.load(mat4.mat, 0)
    const epsilon = SIMD.float32x4.splat(math.EPSILON)
    let ret = SIMD.float32x4.lessThanOrEqual(SIMD.float32x4.abs(SIMD.float32x4.sub(m10, m20)), epsilon)
    if (ret.signMask === 0) return false

    m10 = SIMD.float32x4.load(this.mat, 4)
    m20 = SIMD.float32x4.load(mat4.mat, 4)
    ret = SIMD.float32x4.lessThanOrEqual(SIMD.float32x4.abs(SIMD.float32x4.sub(m10, m20)), epsilon)
    if (ret.signMask === 0) return false

    m10 = SIMD.float32x4.load(this.mat, 8)
    m20 = SIMD.float32x4.load(mat4.mat, 8)
    ret = SIMD.float32x4.lessThanOrEqual(SIMD.float32x4.abs(SIMD.float32x4.sub(m10, m20)), epsilon)
    if (ret.signMask === 0) return false

    m10 = SIMD.float32x4.load(this.mat, 12)
    m20 = SIMD.float32x4.load(mat4.mat, 12)
    ret = SIMD.float32x4.lessThanOrEqual(SIMD.float32x4.abs(SIMD.float32x4.sub(m10, m20)), epsilon)
    if (ret.signMask === 0) return false
    return true
}

/**
 * Module-level SIMD look-at matrix entry.
 */
export function kmMat4LookAtSIMD(pOut: Matrix4Like, pEye: Vec3Like, pCenter: Vec3Like, pUp: Vec3Like): Matrix4Like {
    return (pOut as Matrix4WithSIMD).lookAtSIMD(pEye, pCenter, pUp)
}

/**
 * Builds a look-at matrix with SIMD instructions.
 */
proto.lookAtSIMD = function (eyeVec: Vec3Like, centerVec: Vec3Like, upVec: Vec3Like): Matrix4Like {
    const center = SIMD.float32x4(centerVec.x, centerVec.y, centerVec.z, 0.0)
    const eye = SIMD.float32x4(eyeVec.x, eyeVec.y, eyeVec.z, 0.0)
    const up = SIMD.float32x4(upVec.x, upVec.y, upVec.z, 0.0)

    let f = SIMD.float32x4.sub(center, eye)
    let tmp = SIMD.float32x4.mul(f, f)
    tmp = SIMD.float32x4.add(tmp, SIMD.float32x4.add(
        SIMD.float32x4.swizzle(tmp, 1, 2, 0, 3),
        SIMD.float32x4.swizzle(tmp, 2, 0, 1, 3),
    ))
    f = SIMD.float32x4.mul(f, SIMD.float32x4.reciprocalSqrtApproximation(tmp))

    tmp = SIMD.float32x4.mul(up, up)
    tmp = SIMD.float32x4.add(tmp, SIMD.float32x4.add(
        SIMD.float32x4.swizzle(tmp, 1, 2, 0, 3),
        SIMD.float32x4.swizzle(tmp, 2, 0, 1, 3),
    ))
    const upNorm = SIMD.float32x4.mul(up, SIMD.float32x4.reciprocalSqrtApproximation(tmp))

    const s = SIMD.float32x4.sub(
        SIMD.float32x4.mul(SIMD.float32x4.swizzle(f, 1, 2, 0, 3), SIMD.float32x4.swizzle(upNorm, 2, 0, 1, 3)),
        SIMD.float32x4.mul(SIMD.float32x4.swizzle(f, 2, 0, 1, 3), SIMD.float32x4.swizzle(upNorm, 1, 2, 0, 3)),
    )
    tmp = SIMD.float32x4.mul(s, s)
    tmp = SIMD.float32x4.add(tmp, SIMD.float32x4.add(
        SIMD.float32x4.swizzle(tmp, 1, 2, 0, 3),
        SIMD.float32x4.swizzle(tmp, 2, 0, 1, 3),
    ))
    const sNorm = SIMD.float32x4.mul(s, SIMD.float32x4.reciprocalSqrtApproximation(tmp))

    const u = SIMD.float32x4.sub(
        SIMD.float32x4.mul(SIMD.float32x4.swizzle(sNorm, 1, 2, 0, 3), SIMD.float32x4.swizzle(f, 2, 0, 1, 3)),
        SIMD.float32x4.mul(SIMD.float32x4.swizzle(sNorm, 2, 0, 1, 3), SIMD.float32x4.swizzle(f, 1, 2, 0, 3)),
    )

    const zero = SIMD.float32x4.splat(0.0)
    const negF = SIMD.float32x4.neg(f)
    const tmp01a = SIMD.float32x4.shuffle(sNorm, u, 0, 1, 4, 5)
    const tmp23a = SIMD.float32x4.shuffle(negF, zero, 0, 1, 4, 5)
    const a0 = SIMD.float32x4.shuffle(tmp01a, tmp23a, 0, 2, 4, 6)
    const a1 = SIMD.float32x4.shuffle(tmp01a, tmp23a, 1, 3, 5, 7)

    const tmp01b = SIMD.float32x4.shuffle(sNorm, u, 2, 3, 6, 7)
    const tmp23b = SIMD.float32x4.shuffle(negF, zero, 2, 3, 6, 7)
    const a2 = SIMD.float32x4.shuffle(tmp01b, tmp23b, 0, 2, 4, 6)
    const a3 = SIMD.float32x4(0.0, 0.0, 0.0, 1.0)

    const b0 = SIMD.float32x4(1.0, 0.0, 0.0, 0.0)
    const b1 = SIMD.float32x4(0.0, 1.0, 0.0, 0.0)
    const b2 = SIMD.float32x4(0.0, 0.0, 1.0, 0.0)
    const b3 = SIMD.float32x4.withW(SIMD.float32x4.neg(eye), 1.0)

    SIMD.float32x4.store(this.mat, 0, SIMD.float32x4.add(
        SIMD.float32x4.mul(SIMD.float32x4.swizzle(b0, 0, 0, 0, 0), a0),
        SIMD.float32x4.add(
            SIMD.float32x4.mul(SIMD.float32x4.swizzle(b0, 1, 1, 1, 1), a1),
            SIMD.float32x4.add(
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b0, 2, 2, 2, 2), a2),
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b0, 3, 3, 3, 3), a3),
            ),
        ),
    ))
    SIMD.float32x4.store(this.mat, 4, SIMD.float32x4.add(
        SIMD.float32x4.mul(SIMD.float32x4.swizzle(b1, 0, 0, 0, 0), a0),
        SIMD.float32x4.add(
            SIMD.float32x4.mul(SIMD.float32x4.swizzle(b1, 1, 1, 1, 1), a1),
            SIMD.float32x4.add(
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b1, 2, 2, 2, 2), a2),
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b1, 3, 3, 3, 3), a3),
            ),
        ),
    ))
    SIMD.float32x4.store(this.mat, 8, SIMD.float32x4.add(
        SIMD.float32x4.mul(SIMD.float32x4.swizzle(b2, 0, 0, 0, 0), a0),
        SIMD.float32x4.add(
            SIMD.float32x4.mul(SIMD.float32x4.swizzle(b2, 1, 1, 1, 1), a1),
            SIMD.float32x4.add(
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b2, 2, 2, 2, 2), a2),
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b2, 3, 3, 3, 3), a3),
            ),
        ),
    ))
    SIMD.float32x4.store(this.mat, 12, SIMD.float32x4.add(
        SIMD.float32x4.mul(SIMD.float32x4.swizzle(b3, 0, 0, 0, 0), a0),
        SIMD.float32x4.add(
            SIMD.float32x4.mul(SIMD.float32x4.swizzle(b3, 1, 1, 1, 1), a1),
            SIMD.float32x4.add(
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b3, 2, 2, 2, 2), a2),
                SIMD.float32x4.mul(SIMD.float32x4.swizzle(b3, 3, 3, 3, 3), a3),
            ),
        ),
    ))
    return this
}
