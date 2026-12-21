import { math } from './Utility.js'
import type { Matrix3Like, Matrix4Like, PlaneLike, QuaternionLike, Vec3Like } from './Utility.js'
import { log } from '../components/uDebugger.js'
import { degreesToRadians } from '../core/platform/uMacro.js'

/**
 * 4x4 matrix implementation preserving the legacy `math.Matrix4` instance and static API.
 */
class Matrix4Impl implements Matrix4Like {
    mat: Float32Array

    constructor(mat4?: Matrix4Like) {
        if (mat4 && mat4.mat) {
            this.mat = new Float32Array(mat4.mat)
        } else {
            this.mat = new Float32Array(16)
        }
    }

    /**
 * Fills a matrix from a 16-element array.
 */
    fill(scalarArr: Float32Array | number[]): Matrix4Like {
        for (let i = 0; i < 16; i++) {
            this.mat[i] = scalarArr[i]
        }
        return this
    }

    /**
 * Sets to the identity matrix.
 */
    identity(): Matrix4Like {
        const mat = this.mat
        mat[1] = mat[2] = mat[3] = mat[4] = mat[6] = mat[7]
            = mat[8] = mat[9] = mat[11] = mat[12] = mat[13] = mat[14] = 0
        mat[0] = mat[5] = mat[10] = mat[15] = 1.0
        return this
    }

    /** Read the element at row `row`, column `col` (column-major index row + 4 * col). */
    get(row: number, col: number): number {
        return this.mat[row + 4 * col]
    }

    /**
 * Sets the element at row and col.
 */
    set(row: number, col: number, value: number): void {
        this.mat[row + 4 * col] = value
    }

    /**
 * Swaps elements at two positions.
 */
    swap(r1: number, c1: number, r2: number, c2: number): void {
        const mat = this.mat
        const tmp = mat[r1 + 4 * c1]
        mat[r1 + 4 * c1] = mat[r2 + 4 * c2]
        mat[r2 + 4 * c2] = tmp
    }

    /**
 * Inverts a matrix; returns null when it is not invertible.
 */
    inverse(): Matrix4Like | null {
        const inv = new Matrix4Impl(this)
        const tmp = new Matrix4Impl(identityMatrix)
        if (Matrix4Impl._gaussj(inv, tmp) === false) {
            return null
        }
        return inv
    }

    /**
 * Whether the matrix is the identity.
 */
    isIdentity(): boolean {
        const mat = this.mat
        return mat[0] === 1 && mat[1] === 0 && mat[2] === 0 && mat[3] === 0
            && mat[4] === 0 && mat[5] === 1 && mat[6] === 0 && mat[7] === 0
            && mat[8] === 0 && mat[9] === 0 && mat[10] === 1 && mat[11] === 0
            && mat[12] === 0 && mat[13] === 0 && mat[14] === 0 && mat[15] === 1
    }

    /**
 * Transposes a matrix.
 */
    transpose(): Matrix4Like {
        const mat = this.mat
        const m1 = mat[1]
        const m2 = mat[2]
        const m3 = mat[3]
        const m4 = mat[4]
        const m6 = mat[6]
        const m7 = mat[7]
        const m8 = mat[8]
        const m9 = mat[9]
        const m11 = mat[11]
        const m12 = mat[12]
        const m13 = mat[13]
        const m14 = mat[14]
        mat[1] = m4
        mat[2] = m8
        mat[3] = m12
        mat[4] = m1
        mat[6] = m9
        mat[7] = m13
        mat[8] = m2
        mat[9] = m6
        mat[11] = m14
        mat[12] = m3
        mat[13] = m7
        mat[14] = m11
        return this
    }

    /**
 * Multiplies with the given matrix in place.
 */
    multiply(mat4: Matrix4Like): Matrix4Like {
        multiplyMat4(this, this, mat4)
        return this
    }

    /**
 * Assigns from the given matrix.
 */
    assignFrom(mat4: Matrix4Like): Matrix4Like {
        if (this === mat4) {
            log('mat.Matrix4.assignFrom(): mat4 equals current matrix')
            return this
        }
        const outArr = this.mat
        const inArr = mat4.mat
        for (let i = 0; i < 16; i++) {
            outArr[i] = inArr[i]
        }
        return this
    }

    /**
 * Approximately compares with the given matrix using math.EPSILON.
 */
    equals(mat4: Matrix4Like): boolean {
        if (this === mat4) {
            log('kmMat4AreEqual(): pMat1 and pMat2 are same object.')
            return true
        }
        const matA = this.mat
        const matB = mat4.mat
        const EPSILON = math.EPSILON
        for (let i = 0; i < 16; i++) {
            if (!(matA[i] + EPSILON > matB[i] && matA[i] - EPSILON < matB[i])) {
                return false
            }
        }
        return true
    }

    /**
 * Gets the up vector (second column, normalized).
 */
    getUpVec3(): Vec3Like {
        const mat = this.mat
        return new math.Vec3(mat[4], mat[5], mat[6]).normalize()
    }

    /**
 * Gets the right vector (first column, normalized).
 */
    getRightVec3(): Vec3Like {
        const mat = this.mat
        return new math.Vec3(mat[0], mat[1], mat[2]).normalize()
    }

    /**
 * Gets the forward vector (third column, normalized).
 */
    getForwardVec3(): Vec3Like {
        const mat = this.mat
        return new math.Vec3(mat[8], mat[9], mat[10]).normalize()
    }

    /**
 * Builds a look-at matrix from eye, center and up vectors.
 */
    lookAt(eyeVec: Vec3Like, centerVec: Vec3Like, upVec: Vec3Like): Matrix4Like {
        const f = new math.Vec3(centerVec)
        const up = new math.Vec3(upVec)
        f.subtract(eyeVec)
        f.normalize()
        up.normalize()

        const s = new math.Vec3(f)
        s.cross(up)
        s.normalize()

        const u = new math.Vec3(s)
        u.cross(f)
        s.normalize()

        this.identity()
        const mat = this.mat
        mat[0] = s.x
        mat[4] = s.y
        mat[8] = s.z
        mat[1] = u.x
        mat[5] = u.y
        mat[9] = u.z
        mat[2] = -f.x
        mat[6] = -f.y
        mat[10] = -f.z

        const temp = Matrix4Impl.createByTranslation(-eyeVec.x, -eyeVec.y, -eyeVec.z, tempMatrix)
        this.multiply(temp)
        return this
    }

    /**
 * Extracts the 3x3 rotation matrix from a 4x4 transform.
 */
    extractRotation(): Matrix3Like {
        const matrix = new math.Matrix3()
        const mat4 = this.mat
        const mat3 = matrix.mat
        mat3[0] = mat4[0]
        mat3[1] = mat4[1]
        mat3[2] = mat4[2]
        mat3[3] = mat4[4]
        mat3[4] = mat4[5]
        mat3[5] = mat4[6]
        mat3[6] = mat4[8]
        mat3[7] = mat4[9]
        mat3[8] = mat4[10]
        return matrix
    }

    /**
 * Extracts a plane from a 4x4 transform matrix.
 */
    extractPlane(planeType: number): PlaneLike {
        const plane = new math.Plane()
        const mat = this.mat
        switch (planeType) {
            case math.Plane.RIGHT:
                plane.a = mat[3] - mat[0]
                plane.b = mat[7] - mat[4]
                plane.c = mat[11] - mat[8]
                plane.d = mat[15] - mat[12]
                break
            case math.Plane.LEFT:
                plane.a = mat[3] + mat[0]
                plane.b = mat[7] + mat[4]
                plane.c = mat[11] + mat[8]
                plane.d = mat[15] + mat[12]
                break
            case math.Plane.BOTTOM:
                plane.a = mat[3] + mat[1]
                plane.b = mat[7] + mat[5]
                plane.c = mat[11] + mat[9]
                plane.d = mat[15] + mat[13]
                break
            case math.Plane.TOP:
                plane.a = mat[3] - mat[1]
                plane.b = mat[7] - mat[5]
                plane.c = mat[11] - mat[9]
                plane.d = mat[15] - mat[13]
                break
            case math.Plane.FAR:
                plane.a = mat[3] - mat[2]
                plane.b = mat[7] - mat[6]
                plane.c = mat[11] - mat[10]
                plane.d = mat[15] - mat[14]
                break
            case math.Plane.NEAR:
                plane.a = mat[3] + mat[2]
                plane.b = mat[7] + mat[6]
                plane.c = mat[11] + mat[10]
                plane.d = mat[15] + mat[14]
                break
            default:
                log('math.Matrix4.extractPlane: Invalid plane index')
                break
        }

        const t = Math.sqrt(plane.a * plane.a + plane.b * plane.b + plane.c * plane.c)
        plane.a /= t
        plane.b /= t
        plane.c /= t
        plane.d /= t
        return plane
    }

    /**
 * Gets the axis and angle (radians) of the rotation part.
 */
    toAxisAndAngle(): { axis: Vec3Like; angle: number } {
        const rotation = this.extractRotation()
        const temp = math.Quaternion.rotationMatrix(rotation)
        if (!temp) {
            throw new Error('Matrix4.toAxisAndAngle: invalid rotation matrix')
        }
        return temp.toAxisAndAngle()
    }

    /**
 * Inverts a matrix by Gauss-Jordan elimination; a is the input matrix and b the identity; returns false when singular.
 */
    static _gaussj(a: Matrix4Like, b: Matrix4Like): boolean {
        let icol = 0
        let irow = 0
        const n = 4
        const m = 4
        const indxc = [0, 0, 0, 0]
        const indxr = [0, 0, 0, 0]
        const ipiv = [0, 0, 0, 0]

        for (let i = 0; i < n; i++) {
            let big = 0.0
            for (let j = 0; j < n; j++) {
                if (ipiv[j] !== 1) {
                    for (let k = 0; k < n; k++) {
                        if (ipiv[k] === 0) {
                            const selElement = Math.abs(a.get(j, k))
                            if (selElement >= big) {
                                big = selElement
                                irow = j
                                icol = k
                            }
                        }
                    }
                }
            }
            ++(ipiv[icol])
            if (irow !== icol) {
                for (let l = 0; l < n; l++) {
                    a.swap(irow, l, icol, l)
                }
                for (let l = 0; l < m; l++) {
                    b.swap(irow, l, icol, l)
                }
            }
            indxr[i] = irow
            indxc[i] = icol
            if (a.get(icol, icol) === 0.0) {
                return false
            }

            const pivinv = 1.0 / a.get(icol, icol)
            a.set(icol, icol, 1.0)
            for (let l = 0; l < n; l++) {
                a.set(icol, l, a.get(icol, l) * pivinv)
            }
            for (let l = 0; l < m; l++) {
                b.set(icol, l, b.get(icol, l) * pivinv)
            }

            for (let ll = 0; ll < n; ll++) {
                if (ll !== icol) {
                    const dumb = a.get(ll, icol)
                    a.set(ll, icol, 0.0)
                    for (let l = 0; l < n; l++) {
                        a.set(ll, l, a.get(ll, l) - a.get(icol, l) * dumb)
                    }
                    for (let l = 0; l < m; l++) {
                        // Preserve the legacy form: the right-hand side uses a.get rather than b.get.
                        b.set(ll, l, a.get(ll, l) - b.get(icol, l) * dumb)
                    }
                }
            }
        }
        for (let l = n - 1; l >= 0; l--) {
            if (indxr[l] !== indxc[l]) {
                for (let k = 0; k < n; k++) {
                    a.swap(k, indxr[l], k, indxc[l])
                }
            }
        }
        return true
    }

    /**
 * Builds a matrix rotating around the X axis.
 */
    static createByRotationX(radians: number, matrix?: Matrix4Like): Matrix4Like {
        const ret = matrix || new Matrix4Impl()
        const mat = ret.mat
        mat[0] = 1.0
        mat[3] = mat[2] = mat[1] = 0.0
        mat[4] = 0.0
        mat[5] = Math.cos(radians)
        mat[6] = Math.sin(radians)
        mat[7] = 0.0
        mat[8] = 0.0
        mat[9] = -Math.sin(radians)
        mat[10] = Math.cos(radians)
        mat[11] = 0.0
        mat[14] = mat[13] = mat[12] = 0.0
        mat[15] = 1.0
        return ret
    }

    /**
 * Builds a matrix rotating around the Y axis.
 */
    static createByRotationY(radians: number, matrix?: Matrix4Like): Matrix4Like {
        const ret = matrix || new Matrix4Impl()
        const mat = ret.mat
        mat[0] = Math.cos(radians)
        mat[1] = 0.0
        mat[2] = -Math.sin(radians)
        mat[3] = 0.0
        mat[7] = mat[6] = mat[4] = 0.0
        mat[5] = 1.0
        mat[8] = Math.sin(radians)
        mat[9] = 0.0
        mat[10] = Math.cos(radians)
        mat[11] = 0.0
        mat[14] = mat[13] = mat[12] = 0.0
        mat[15] = 1.0
        return ret
    }

    /**
 * Builds a matrix rotating around the Z axis.
 */
    static createByRotationZ(radians: number, matrix?: Matrix4Like): Matrix4Like {
        const ret = matrix || new Matrix4Impl()
        const mat = ret.mat
        mat[0] = Math.cos(radians)
        mat[1] = Math.sin(radians)
        mat[3] = mat[2] = 0.0
        mat[4] = -Math.sin(radians)
        mat[5] = Math.cos(radians)
        mat[7] = mat[6] = 0.0
        mat[11] = mat[9] = mat[8] = 0.0
        mat[10] = 1.0
        mat[14] = mat[13] = mat[12] = 0.0
        mat[15] = 1.0
        return ret
    }

    /**
 * Builds a rotation matrix from pitch/yaw/roll.
 */
    static createByPitchYawRoll(pitch: number, yaw: number, roll: number, matrix?: Matrix4Like): Matrix4Like {
        const ret = matrix || new Matrix4Impl()
        const cr = Math.cos(pitch)
        const sr = Math.sin(pitch)
        const cp = Math.cos(yaw)
        const sp = Math.sin(yaw)
        const cy = Math.cos(roll)
        const sy = Math.sin(roll)
        const srsp = sr * sp
        const crsp = cr * sp
        const mat = ret.mat

        mat[0] = cp * cy
        mat[4] = cp * sy
        mat[8] = -sp
        mat[1] = srsp * cy - cr * sy
        mat[5] = srsp * sy + cr * cy
        mat[9] = sr * cp
        mat[2] = crsp * cy + sr * sy
        mat[6] = crsp * sy - sr * cy
        mat[10] = cr * cp
        mat[3] = mat[7] = mat[11] = 0.0
        mat[15] = 1.0
        return ret
    }

    /**
 * Builds a rotation matrix from a quaternion.
 */
    static createByQuaternion(quaternion: QuaternionLike, matrix?: Matrix4Like): Matrix4Like {
        const ret = matrix || new Matrix4Impl()
        const mat = ret.mat
        mat[0] = 1.0 - 2.0 * (quaternion.y * quaternion.y + quaternion.z * quaternion.z)
        mat[1] = 2.0 * (quaternion.x * quaternion.y + quaternion.z * quaternion.w)
        mat[2] = 2.0 * (quaternion.x * quaternion.z - quaternion.y * quaternion.w)
        mat[3] = 0.0
        mat[4] = 2.0 * (quaternion.x * quaternion.y - quaternion.z * quaternion.w)
        mat[5] = 1.0 - 2.0 * (quaternion.x * quaternion.x + quaternion.z * quaternion.z)
        mat[6] = 2.0 * (quaternion.z * quaternion.y + quaternion.x * quaternion.w)
        mat[7] = 0.0
        mat[8] = 2.0 * (quaternion.x * quaternion.z + quaternion.y * quaternion.w)
        mat[9] = 2.0 * (quaternion.y * quaternion.z - quaternion.x * quaternion.w)
        mat[10] = 1.0 - 2.0 * (quaternion.x * quaternion.x + quaternion.y * quaternion.y)
        mat[11] = 0.0
        mat[14] = mat[13] = mat[12] = 0
        mat[15] = 1.0
        return ret
    }

    /**
 * Builds a 4x4 transform from a 3x3 rotation matrix and translation vector.
 */
    static createByRotationTranslation(rotation: Matrix3Like, translation: Vec3Like, matrix?: Matrix4Like): Matrix4Like {
        const ret = matrix || new Matrix4Impl()
        const mat = ret.mat
        const rMat = rotation.mat
        mat[0] = rMat[0]
        mat[1] = rMat[1]
        mat[2] = rMat[2]
        mat[3] = 0.0
        mat[4] = rMat[3]
        mat[5] = rMat[4]
        mat[6] = rMat[5]
        mat[7] = 0.0
        mat[8] = rMat[6]
        mat[9] = rMat[7]
        mat[10] = rMat[8]
        mat[11] = 0.0
        mat[12] = translation.x
        mat[13] = translation.y
        mat[14] = translation.z
        mat[15] = 1.0
        return ret
    }

    /**
 * Builds a matrix from scale factors.
 */
    static createByScale(x: number, y: number, z: number, matrix?: Matrix4Like): Matrix4Like {
        const ret = matrix || new Matrix4Impl()
        const mat = ret.mat
        mat[0] = x
        mat[5] = y
        mat[10] = z
        mat[15] = 1.0
        mat[1] = mat[2] = mat[3] = mat[4] = mat[6] = mat[7]
            = mat[8] = mat[9] = mat[11] = mat[12] = mat[13] = mat[14] = 0
        return ret
    }

    /**
 * Builds a matrix from a translation.
 */
    static createByTranslation(x: number, y: number, z: number, matrix?: Matrix4Like): Matrix4Like {
        const ret = matrix || new Matrix4Impl()
        ret.identity()
        ret.mat[12] = x
        ret.mat[13] = y
        ret.mat[14] = z
        return ret
    }

    /**
 * Builds a perspective projection matrix; returns null for invalid arguments.
 */
    static createPerspectiveProjection(fovY: number, aspect: number, zNear: number, zFar: number): Matrix4Like | null {
        const r = degreesToRadians(fovY / 2)
        const deltaZ = zFar - zNear
        const s = Math.sin(r)
        if (deltaZ === 0 || s === 0 || aspect === 0) {
            return null
        }
        const cotangent = Math.cos(r) / s
        const matrix = new Matrix4Impl()
        const mat = matrix.mat
        matrix.identity()
        mat[0] = cotangent / aspect
        mat[5] = cotangent
        mat[10] = -(zFar + zNear) / deltaZ
        mat[11] = -1
        mat[14] = -2 * zNear * zFar / deltaZ
        mat[15] = 0
        return matrix
    }

    /**
 * Builds an orthographic projection matrix.
 */
    static createOrthographicProjection(left: number, right: number, bottom: number, top: number, nearVal: number, farVal: number): Matrix4Like {
        const matrix = new Matrix4Impl()
        const mat = matrix.mat
        matrix.identity()
        mat[0] = 2 / (right - left)
        mat[5] = 2 / (top - bottom)
        mat[10] = -2 / (farVal - nearVal)
        mat[12] = -((right + left) / (right - left))
        mat[13] = -((top + bottom) / (top - bottom))
        mat[14] = -((farVal + nearVal) / (farVal - nearVal))
        return matrix
    }

    /**
 * Builds a rotation matrix from an axis and angle.
 */
    static createByAxisAndAngle(axis: Vec3Like, radians: number, matrix?: Matrix4Like): Matrix4Like {
        const ret = matrix || new Matrix4Impl()
        // Fix a legacy typo: `var mat = this.mat` yielded undefined in a static context,
        // use the target `matrix.mat` instead, consistent with the other createBy* factories.
        const mat = ret.mat
        const rcos = Math.cos(radians)
        const rsin = Math.sin(radians)
        const normalizedAxis = new math.Vec3(axis)
        normalizedAxis.normalize()

        mat[0] = rcos + normalizedAxis.x * normalizedAxis.x * (1 - rcos)
        mat[1] = normalizedAxis.z * rsin + normalizedAxis.y * normalizedAxis.x * (1 - rcos)
        mat[2] = -normalizedAxis.y * rsin + normalizedAxis.z * normalizedAxis.x * (1 - rcos)
        mat[3] = 0.0
        mat[4] = -normalizedAxis.z * rsin + normalizedAxis.x * normalizedAxis.y * (1 - rcos)
        mat[5] = rcos + normalizedAxis.y * normalizedAxis.y * (1 - rcos)
        mat[6] = normalizedAxis.x * rsin + normalizedAxis.z * normalizedAxis.y * (1 - rcos)
        mat[7] = 0.0
        mat[8] = normalizedAxis.y * rsin + normalizedAxis.x * normalizedAxis.z * (1 - rcos)
        mat[9] = -normalizedAxis.x * rsin + normalizedAxis.y * normalizedAxis.z * (1 - rcos)
        mat[10] = rcos + normalizedAxis.z * normalizedAxis.z * (1 - rcos)
        mat[11] = 0.0
        mat[12] = mat[13] = mat[14] = 0.0
        mat[15] = 1.0
        return ret
    }
}

/**
 * Matrix multiplication: pOut = pM1 * pM2, shared by the instance method and module-level kmMat4Multiply.
 */
function multiplyMat4(pOut: Matrix4Like, pM1: Matrix4Like, pM2: Matrix4Like): Matrix4Like {
    const outArray = pOut.mat
    const mat1 = pM1.mat
    const mat2 = pM2.mat
    const a00 = mat1[0]
    const a01 = mat1[1]
    const a02 = mat1[2]
    const a03 = mat1[3]
    const a10 = mat1[4]
    const a11 = mat1[5]
    const a12 = mat1[6]
    const a13 = mat1[7]
    const a20 = mat1[8]
    const a21 = mat1[9]
    const a22 = mat1[10]
    const a23 = mat1[11]
    const a30 = mat1[12]
    const a31 = mat1[13]
    const a32 = mat1[14]
    const a33 = mat1[15]
    const b00 = mat2[0]
    const b01 = mat2[1]
    const b02 = mat2[2]
    const b03 = mat2[3]
    const b10 = mat2[4]
    const b11 = mat2[5]
    const b12 = mat2[6]
    const b13 = mat2[7]
    const b20 = mat2[8]
    const b21 = mat2[9]
    const b22 = mat2[10]
    const b23 = mat2[11]
    const b30 = mat2[12]
    const b31 = mat2[13]
    const b32 = mat2[14]
    const b33 = mat2[15]

    outArray[0] = b00 * a00 + b01 * a10 + b02 * a20 + b03 * a30
    outArray[1] = b00 * a01 + b01 * a11 + b02 * a21 + b03 * a31
    outArray[2] = b00 * a02 + b01 * a12 + b02 * a22 + b03 * a32
    outArray[3] = b00 * a03 + b01 * a13 + b02 * a23 + b03 * a33
    outArray[4] = b10 * a00 + b11 * a10 + b12 * a20 + b13 * a30
    outArray[5] = b10 * a01 + b11 * a11 + b12 * a21 + b13 * a31
    outArray[6] = b10 * a02 + b11 * a12 + b12 * a22 + b13 * a32
    outArray[7] = b10 * a03 + b11 * a13 + b12 * a23 + b13 * a33
    outArray[8] = b20 * a00 + b21 * a10 + b22 * a20 + b23 * a30
    outArray[9] = b20 * a01 + b21 * a11 + b22 * a21 + b23 * a31
    outArray[10] = b20 * a02 + b21 * a12 + b22 * a22 + b23 * a32
    outArray[11] = b20 * a03 + b21 * a13 + b22 * a23 + b23 * a33
    outArray[12] = b30 * a00 + b31 * a10 + b32 * a20 + b33 * a30
    outArray[13] = b30 * a01 + b31 * a11 + b32 * a21 + b33 * a31
    outArray[14] = b30 * a02 + b31 * a12 + b32 * a22 + b33 * a32
    outArray[15] = b30 * a03 + b31 * a13 + b32 * a23 + b33 * a33
    return pOut
}

/**
 * Internal identity matrix reused by inversion.
 */
const identityMatrix = new Matrix4Impl().identity()
/**
 * Internal scratch matrix reused by lookAt.
 */
const tempMatrix = new Matrix4Impl()

/**
 * Sets a matrix to identity and returns it.
 */
export function kmMat4Identity(pOut: Matrix4Like): Matrix4Like {
    return pOut.identity()
}

/**
 * Computes the inverse of pM into pOut; returns null when not invertible.
 */
export function kmMat4Inverse(pOut: Matrix4Like, pM: Matrix4Like): Matrix4Like | null {
    const inv = new Matrix4Impl(pM)
    const tmp = new Matrix4Impl(identityMatrix)
    if (Matrix4Impl._gaussj(inv, tmp) === false) {
        return null
    }
    pOut.assignFrom(inv)
    return pOut
}

/**
 * pOut = pM1 * pM2.
 */
export function kmMat4Multiply(pOut: Matrix4Like, pM1: Matrix4Like, pM2: Matrix4Like): Matrix4Like {
    return multiplyMat4(pOut, pM1, pM2)
}

/**
 * Returns the product of two matrices as a Float32Array.
 */
export function getMat4MultiplyValue(pM1: Matrix4Like, pM2: Matrix4Like): Float32Array {
    const m1 = pM1.mat
    const m2 = pM2.mat
    const mat = new Float32Array(16)
    mat[0] = m1[0] * m2[0] + m1[4] * m2[1] + m1[8] * m2[2] + m1[12] * m2[3]
    mat[1] = m1[1] * m2[0] + m1[5] * m2[1] + m1[9] * m2[2] + m1[13] * m2[3]
    mat[2] = m1[2] * m2[0] + m1[6] * m2[1] + m1[10] * m2[2] + m1[14] * m2[3]
    mat[3] = m1[3] * m2[0] + m1[7] * m2[1] + m1[11] * m2[2] + m1[15] * m2[3]
    mat[4] = m1[0] * m2[4] + m1[4] * m2[5] + m1[8] * m2[6] + m1[12] * m2[7]
    mat[5] = m1[1] * m2[4] + m1[5] * m2[5] + m1[9] * m2[6] + m1[13] * m2[7]
    mat[6] = m1[2] * m2[4] + m1[6] * m2[5] + m1[10] * m2[6] + m1[14] * m2[7]
    mat[7] = m1[3] * m2[4] + m1[7] * m2[5] + m1[11] * m2[6] + m1[15] * m2[7]
    mat[8] = m1[0] * m2[8] + m1[4] * m2[9] + m1[8] * m2[10] + m1[12] * m2[11]
    mat[9] = m1[1] * m2[8] + m1[5] * m2[9] + m1[9] * m2[10] + m1[13] * m2[11]
    mat[10] = m1[2] * m2[8] + m1[6] * m2[9] + m1[10] * m2[10] + m1[14] * m2[11]
    mat[11] = m1[3] * m2[8] + m1[7] * m2[9] + m1[11] * m2[10] + m1[15] * m2[11]
    mat[12] = m1[0] * m2[12] + m1[4] * m2[13] + m1[8] * m2[14] + m1[12] * m2[15]
    mat[13] = m1[1] * m2[12] + m1[5] * m2[13] + m1[9] * m2[14] + m1[13] * m2[15]
    mat[14] = m1[2] * m2[12] + m1[6] * m2[13] + m1[10] * m2[14] + m1[14] * m2[15]
    mat[15] = m1[3] * m2[12] + m1[7] * m2[13] + m1[11] * m2[14] + m1[15] * m2[15]
    return mat
}

/**
 * Assigns pIn to pOut.
 */
export function kmMat4Assign(pOut: Matrix4Like, pIn: Matrix4Like): Matrix4Like {
    if (pOut === pIn) {
        log('kmMat4Assign(): pOut equals pIn')
        return pOut
    }
    return pOut.assignFrom(pIn)
}

/**
 * Builds a translation matrix.
 */
export function kmMat4Translation(pOut: Matrix4Like, x: number, y: number, z: number): Matrix4Like {
    const mat = pOut.mat
    mat[0] = mat[5] = mat[10] = mat[15] = 1.0
    mat[1] = mat[2] = mat[3] = mat[4] = mat[6] = mat[7] = mat[8] = mat[9] = mat[11] = 0.0
    mat[12] = x
    mat[13] = y
    mat[14] = z
    return pOut
}

/**
 * Builds a perspective projection matrix; returns null for invalid arguments.
 */
export function kmMat4PerspectiveProjection(pOut: Matrix4Like, fovY: number, aspect: number, zNear: number, zFar: number): Matrix4Like | null {
    const r = degreesToRadians(fovY / 2)
    const deltaZ = zFar - zNear
    const s = Math.sin(r)
    if (deltaZ === 0 || s === 0 || aspect === 0) {
        return null
    }
    const cotangent = Math.cos(r) / s
    pOut.identity()
    pOut.mat[0] = cotangent / aspect
    pOut.mat[5] = cotangent
    pOut.mat[10] = -(zFar + zNear) / deltaZ
    pOut.mat[11] = -1
    pOut.mat[14] = -2 * zNear * zFar / deltaZ
    pOut.mat[15] = 0
    return pOut
}

/**
 * Builds an orthographic projection matrix.
 */
export function kmMat4OrthographicProjection(pOut: Matrix4Like, left: number, right: number, bottom: number, top: number, nearVal: number, farVal: number): Matrix4Like {
    pOut.identity()
    pOut.mat[0] = 2 / (right - left)
    pOut.mat[5] = 2 / (top - bottom)
    pOut.mat[10] = -2 / (farVal - nearVal)
    pOut.mat[12] = -((right + left) / (right - left))
    pOut.mat[13] = -((top + bottom) / (top - bottom))
    pOut.mat[14] = -((farVal + nearVal) / (farVal - nearVal))
    return pOut
}

/**
 * Builds a look-at matrix.
 */
export function kmMat4LookAt(pOut: Matrix4Like, pEye: Vec3Like, pCenter: Vec3Like, pUp: Vec3Like): Matrix4Like {
    const f = new math.Vec3(pCenter)
    const up = new math.Vec3(pUp)
    f.subtract(pEye)
    f.normalize()
    up.normalize()

    const s = new math.Vec3(f)
    s.cross(up)
    s.normalize()

    const u = new math.Vec3(s)
    u.cross(f)
    s.normalize()

    pOut.identity()
    pOut.mat[0] = s.x
    pOut.mat[4] = s.y
    pOut.mat[8] = s.z
    pOut.mat[1] = u.x
    pOut.mat[5] = u.y
    pOut.mat[9] = u.z
    pOut.mat[2] = -f.x
    pOut.mat[6] = -f.y
    pOut.mat[10] = -f.z

    const translate = Matrix4Impl.createByTranslation(-pEye.x, -pEye.y, -pEye.z)
    pOut.multiply(translate)
    return pOut
}

/**
 * Builds a rotation matrix from an axis and angle.
 */
export function kmMat4RotationAxisAngle(pOut: Matrix4Like, axis: Vec3Like, radians: number): Matrix4Like {
    const rcos = Math.cos(radians)
    const rsin = Math.sin(radians)
    const normalizedAxis = new math.Vec3(axis)
    normalizedAxis.normalize()

    pOut.mat[0] = rcos + normalizedAxis.x * normalizedAxis.x * (1 - rcos)
    pOut.mat[1] = normalizedAxis.z * rsin + normalizedAxis.y * normalizedAxis.x * (1 - rcos)
    pOut.mat[2] = -normalizedAxis.y * rsin + normalizedAxis.z * normalizedAxis.x * (1 - rcos)
    pOut.mat[3] = 0.0
    pOut.mat[4] = -normalizedAxis.z * rsin + normalizedAxis.x * normalizedAxis.y * (1 - rcos)
    pOut.mat[5] = rcos + normalizedAxis.y * normalizedAxis.y * (1 - rcos)
    pOut.mat[6] = normalizedAxis.x * rsin + normalizedAxis.z * normalizedAxis.y * (1 - rcos)
    pOut.mat[7] = 0.0
    pOut.mat[8] = normalizedAxis.y * rsin + normalizedAxis.x * normalizedAxis.z * (1 - rcos)
    pOut.mat[9] = -normalizedAxis.x * rsin + normalizedAxis.y * normalizedAxis.z * (1 - rcos)
    pOut.mat[10] = rcos + normalizedAxis.z * normalizedAxis.z * (1 - rcos)
    pOut.mat[11] = 0.0
    pOut.mat[12] = 0.0
    pOut.mat[13] = 0.0
    pOut.mat[14] = 0.0
    pOut.mat[15] = 1.0
    return pOut
}

/**
 * Exported constructor alias.
 */
export const kmMat4 = Matrix4Impl

math.Matrix4 = Matrix4Impl
