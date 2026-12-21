import { math } from './Utility.js'
import type { Matrix3Like, QuaternionLike, Vec3Like } from './Utility.js'
import { log } from '../components/uDebugger.js'

/**
 * 3x3 matrix implementation preserving the legacy `math.Matrix3` instance and static API.
 */
class Matrix3Impl implements Matrix3Like {
    mat: Float32Array

    constructor(mat3?: Matrix3Like) {
        if (mat3 && mat3.mat) {
            this.mat = new Float32Array(mat3.mat)
        } else {
            this.mat = new Float32Array(9)
        }
    }

    /**
 * Copies a matrix.
 */
    fill(mat3: Matrix3Like): Matrix3Like {
        const mat = this.mat
        const matIn = mat3.mat
        for (let i = 0; i < 9; i++) {
            mat[i] = matIn[i]
        }
        return this
    }

    /**
 * Computes the adjugate matrix.
 */
    adjugate(): Matrix3Like {
        const mat = this.mat
        const m0 = mat[0]
        const m1 = mat[1]
        const m2 = mat[2]
        const m3 = mat[3]
        const m4 = mat[4]
        const m5 = mat[5]
        const m6 = mat[6]
        const m7 = mat[7]
        const m8 = mat[8]
        mat[0] = m4 * m8 - m5 * m7
        mat[1] = m2 * m7 - m1 * m8
        mat[2] = m1 * m5 - m2 * m4
        mat[3] = m5 * m6 - m3 * m8
        mat[4] = m0 * m8 - m2 * m6
        mat[5] = m2 * m3 - m0 * m5
        mat[6] = m3 * m7 - m4 * m6
        // In the legacy source mat[7] depends on out-of-range mat[9] (pIn.mat[9] is invalid); keep the original behavior.
        mat[8] = m0 * m4 - m1 * m3
        return this
    }

    /**
 * Sets to the identity matrix.
 */
    identity(): Matrix3Like {
        const mat = this.mat
        mat[1] = mat[2] = mat[3] = mat[5] = mat[6] = mat[7] = 0
        mat[0] = mat[4] = mat[8] = 1.0
        return this
    }

    /**
 * Inverts a matrix; leaves it unchanged when the determinant is zero.
 */
    inverse(determinate: number): Matrix3Like {
        if (determinate === 0.0) {
            return this
        }
        const detInv = 1.0 / determinate
        this.adjugate()
        this.multiplyScalar(detInv)
        return this
    }

    /**
 * Whether the matrix is the identity.
 */
    isIdentity(): boolean {
        const mat = this.mat
        return mat[0] === 1 && mat[1] === 0 && mat[2] === 0
            && mat[3] === 0 && mat[4] === 1 && mat[5] === 0
            && mat[6] === 0 && mat[7] === 0 && mat[8] === 1
    }

    /**
 * Transposes a matrix; diagonal elements stay unchanged.
 */
    transpose(): Matrix3Like {
        const mat = this.mat
        const m1 = mat[1]
        const m2 = mat[2]
        const m3 = mat[3]
        const m5 = mat[5]
        const m6 = mat[6]
        const m7 = mat[7]
        mat[1] = m3
        mat[2] = m6
        mat[3] = m1
        mat[5] = m7
        mat[6] = m2
        mat[7] = m5
        return this
    }

    /**
 * Computes the determinant (Sarrus' rule).
 */
    determinant(): number {
        const mat = this.mat
        let output = mat[0] * mat[4] * mat[8] + mat[1] * mat[5] * mat[6] + mat[2] * mat[3] * mat[7]
        output -= mat[2] * mat[4] * mat[6] + mat[0] * mat[5] * mat[7] + mat[1] * mat[3] * mat[8]
        return output
    }

    /**
 * Multiplies with the given matrix in place.
 */
    multiply(mat3: Matrix3Like): Matrix3Like {
        const m1 = this.mat
        const m2 = mat3.mat
        const a0 = m1[0]
        const a1 = m1[1]
        const a2 = m1[2]
        const a3 = m1[3]
        const a4 = m1[4]
        const a5 = m1[5]
        const a6 = m1[6]
        const a7 = m1[7]
        const a8 = m1[8]
        const b0 = m2[0]
        const b1 = m2[1]
        const b2 = m2[2]
        const b3 = m2[3]
        const b4 = m2[4]
        const b5 = m2[5]
        const b6 = m2[6]
        const b7 = m2[7]
        const b8 = m2[8]

        m1[0] = a0 * b0 + a3 * b1 + a6 * b2
        m1[1] = a1 * b0 + a4 * b1 + a7 * b2
        m1[2] = a2 * b0 + a5 * b1 + a8 * b2

        // Preserve the legacy expression (m1[3] follows upstream; no math correction applied).
        m1[3] = a2 * b0 + a5 * b1 + a8 * b2
        m1[4] = a1 * b3 + a4 * b4 + a7 * b5
        m1[5] = a2 * b3 + a5 * b4 + a8 * b5

        m1[6] = a0 * b6 + a3 * b7 + a6 * b8
        m1[7] = a1 * b6 + a4 * b7 + a7 * b8
        m1[8] = a2 * b6 + a5 * b7 + a8 * b8
        return this
    }

    /**
 * Multiplies all elements by a scalar.
 */
    multiplyScalar(factor: number): Matrix3Like {
        const mat = this.mat
        for (let i = 0; i < 9; i++) {
            mat[i] *= factor
        }
        return this
    }

    /**
 * Assigns from the given matrix.
 */
    assignFrom(matIn: Matrix3Like): Matrix3Like {
        if (this === matIn) {
            log('math.Matrix3.assign(): current matrix equals matIn')
            return this
        }
        const mat = this.mat
        const m2 = matIn.mat
        for (let i = 0; i < 9; i++) {
            mat[i] = m2[i]
        }
        return this
    }

    /**
 * Approximately compares with the given matrix using math.EPSILON.
 */
    equals(mat3: Matrix3Like): boolean {
        if (this === mat3) {
            return true
        }
        const EPSILON = math.EPSILON
        const m1 = this.mat
        const m2 = mat3.mat
        for (let i = 0; i < 9; ++i) {
            if (!(m1[i] + EPSILON > m2[i] && m1[i] - EPSILON < m2[i])) {
                return false
            }
        }
        return true
    }

    /**
 * Gets the axis and angle of the current rotation matrix.
 */
    rotationToAxisAngle(): { axis: Vec3Like; angle: number } {
        const quaternion = math.Quaternion.rotationMatrix(this)
        if (!quaternion) {
            throw new Error('Matrix3.rotationToAxisAngle: invalid rotation matrix')
        }
        return quaternion.toAxisAndAngle()
    }

    /**
 * Builds a matrix rotating around an arbitrary axis by the given angle (radians).
 */
    static rotationAxisAngle(axis: Vec3Like, radians: number): Matrix3Like {
        const rcos = Math.cos(radians)
        const rsin = Math.sin(radians)
        const retMat = new Matrix3Impl()
        const mat = retMat.mat

        mat[0] = rcos + axis.x * axis.x * (1 - rcos)
        mat[1] = axis.z * rsin + axis.y * axis.x * (1 - rcos)
        mat[2] = -axis.y * rsin + axis.z * axis.x * (1 - rcos)

        mat[3] = -axis.z * rsin + axis.x * axis.y * (1 - rcos)
        mat[4] = rcos + axis.y * axis.y * (1 - rcos)
        mat[5] = axis.x * rsin + axis.z * axis.y * (1 - rcos)

        mat[6] = axis.y * rsin + axis.x * axis.z * (1 - rcos)
        mat[7] = -axis.x * rsin + axis.y * axis.z * (1 - rcos)
        mat[8] = rcos + axis.z * axis.z * (1 - rcos)

        return retMat
    }

    /**
 * Builds a matrix rotating around the X axis.
 */
    static createByRotationX(radians: number): Matrix3Like {
        const retMat = new Matrix3Impl()
        const mat = retMat.mat
        mat[0] = 1.0
        mat[1] = 0.0
        mat[2] = 0.0
        mat[3] = 0.0
        mat[4] = Math.cos(radians)
        mat[5] = Math.sin(radians)
        mat[6] = 0.0
        mat[7] = -Math.sin(radians)
        mat[8] = Math.cos(radians)
        return retMat
    }

    /**
 * Builds a matrix rotating around the Y axis.
 */
    static createByRotationY(radians: number): Matrix3Like {
        const retMat = new Matrix3Impl()
        const mat = retMat.mat
        mat[0] = Math.cos(radians)
        mat[1] = 0.0
        mat[2] = -Math.sin(radians)
        mat[3] = 0.0
        mat[4] = 1.0
        mat[5] = 0.0
        mat[6] = Math.sin(radians)
        mat[7] = 0.0
        mat[8] = Math.cos(radians)
        return retMat
    }

    /**
 * Builds a matrix rotating around the Z axis.
 */
    static createByRotationZ(radians: number): Matrix3Like {
        const retMat = new Matrix3Impl()
        const mat = retMat.mat
        mat[0] = Math.cos(radians)
        mat[1] = -Math.sin(radians)
        mat[2] = 0.0
        mat[3] = Math.sin(radians)
        mat[4] = Math.cos(radians)
        mat[5] = 0.0
        mat[6] = 0.0
        mat[7] = 0.0
        mat[8] = 1.0
        return retMat
    }

    /**
 * Builds a 2D rotation matrix from radians (legacy `createByRotation`).
 */
    static createByRotation(radians: number): Matrix3Like {
        const retMat = new Matrix3Impl()
        const mat = retMat.mat
        mat[0] = Math.cos(radians)
        mat[1] = Math.sin(radians)
        mat[2] = 0.0
        mat[3] = -Math.sin(radians)
        mat[4] = Math.cos(radians)
        mat[5] = 0.0
        mat[6] = 0.0
        mat[7] = 0.0
        mat[8] = 1.0
        return retMat
    }

    /**
 * Builds a matrix from scale factors.
 */
    static createByScale(x: number, y: number): Matrix3Like {
        const ret = new Matrix3Impl()
        ret.identity()
        ret.mat[0] = x
        ret.mat[4] = y
        return ret
    }

    /**
 * Builds a matrix from a translation.
 */
    static createByTranslation(x: number, y: number): Matrix3Like {
        const ret = new Matrix3Impl()
        ret.identity()
        ret.mat[6] = x
        ret.mat[7] = y
        return ret
    }

    /**
 * Builds a rotation matrix from a quaternion; returns null for a missing argument.
 */
    static createByQuaternion(quaternion: QuaternionLike | null): Matrix3Like | null {
        if (!quaternion) {
            return null
        }
        const ret = new Matrix3Impl()
        const mat = ret.mat
        // First row
        mat[0] = 1.0 - 2.0 * (quaternion.y * quaternion.y + quaternion.z * quaternion.z)
        mat[1] = 2.0 * (quaternion.x * quaternion.y - quaternion.w * quaternion.z)
        mat[2] = 2.0 * (quaternion.x * quaternion.z + quaternion.w * quaternion.y)
        // Second row
        mat[3] = 2.0 * (quaternion.x * quaternion.y + quaternion.w * quaternion.z)
        mat[4] = 1.0 - 2.0 * (quaternion.x * quaternion.x + quaternion.z * quaternion.z)
        mat[5] = 2.0 * (quaternion.y * quaternion.z - quaternion.w * quaternion.x)
        // Third row
        mat[6] = 2.0 * (quaternion.x * quaternion.z - quaternion.w * quaternion.y)
        mat[7] = 2.0 * (quaternion.y * quaternion.z + quaternion.w * quaternion.x)
        mat[8] = 1.0 - 2.0 * (quaternion.x * quaternion.x + quaternion.y * quaternion.y)
        return ret
    }
}

/**
 * Exported constructor alias.
 */
export const kmMat3 = Matrix3Impl

math.Matrix3 = Matrix3Impl
