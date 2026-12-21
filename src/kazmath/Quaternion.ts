import { math } from './Utility.js'
import type { Mat3Like, QuaternionLike, Vec3Like } from './Utility.js'
import { degreesToRadians } from '../core/platform/uMacro.js'

/**
 * Quaternion implementation preserving the legacy `math.Quaternion` instance and static API.
 */
class QuaternionImpl implements QuaternionLike {
    x: number
    y: number
    z: number
    w: number

    constructor(x?: QuaternionLike | number, y?: number, z?: number, w?: number) {
        if (x && y === undefined) {
            this.x = (x as QuaternionLike).x
            this.y = (x as QuaternionLike).y
            this.z = (x as QuaternionLike).z
            this.w = (x as QuaternionLike).w
        } else {
            this.x = (x as number) || 0
            this.y = y || 0
            this.z = z || 0
            this.w = w || 0
        }
    }

    /**
 * Sets the current quaternion to the conjugate of the given one.
 */
    conjugate(quaternion: QuaternionLike): QuaternionLike {
        this.x = -quaternion.x
        this.y = -quaternion.y
        this.z = -quaternion.z
        this.w = quaternion.w
        return this
    }

    /**
 * Dot product: A·B = Aw·Bw + Ax·Bx + Ay·By + Az·Bz.
 */
    dot(quaternion: QuaternionLike): number {
        return this.w * quaternion.w + this.x * quaternion.x + this.y * quaternion.y + this.z * quaternion.z
    }

    /**
 * Exponentiation; unimplemented in legacy, preserves the original behavior (returns itself).
 */
    exponential(): QuaternionLike {
        return this
    }

    /**
 * Sets to the identity quaternion (0, 0, 0, 1).
 */
    identity(): QuaternionLike {
        this.x = 0.0
        this.y = 0.0
        this.z = 0.0
        this.w = 1.0
        return this
    }

    /**
 * Inverts by conjugating then scaling by the squared length.
 */
    inverse(): QuaternionLike {
        const len = this.length()
        if (Math.abs(len) > math.EPSILON) {
            this.x = 0.0
            this.y = 0.0
            this.z = 0.0
            this.w = 0.0
            return this
        }
        this.conjugate(this).scale(1.0 / len)
        return this
    }

    /**
 * Whether the quaternion is the identity.
 */
    isIdentity(): boolean {
        return this.x === 0.0 && this.y === 0.0 && this.z === 0.0 && this.w === 1.0
    }

    /**
 * Length.
 */
    length(): number {
        return Math.sqrt(this.lengthSq())
    }

    /**
 * Squared length (avoids a square root).
 */
    lengthSq(): number {
        return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w
    }

    /**
 * Multiplies the current quaternion by the given quaternion.
 */
    multiply(quaternion: QuaternionLike): QuaternionLike {
        const x = this.x
        const y = this.y
        const z = this.z
        const w = this.w
        this.w = w * quaternion.w - x * quaternion.x - y * quaternion.y - z * quaternion.z
        this.x = w * quaternion.x + x * quaternion.w + y * quaternion.z - z * quaternion.y
        this.y = w * quaternion.y + y * quaternion.w + z * quaternion.x - x * quaternion.z
        this.z = w * quaternion.z + z * quaternion.w + x * quaternion.y - y * quaternion.x
        return this
    }

    /**
 * Normalizes.
 */
    normalize(): QuaternionLike {
        const length = this.length()
        if (Math.abs(length) <= math.EPSILON) {
            throw new Error('current quaternion is an invalid value')
        }
        this.scale(1.0 / length)
        return this
    }

    /**
 * Rotates around an axis by the given angle (radians).
 */
    rotationAxis(axis: Vec3Like, angle: number): QuaternionLike {
        const rad = angle * 0.5
        const s = Math.sin(rad)
        this.w = Math.cos(rad)
        this.x = axis.x * s
        this.y = axis.y * s
        this.z = axis.z * s
        return this
    }

    /**
 * Spherical linear interpolation.
 */
    slerp(quaternion: QuaternionLike, t: number): QuaternionLike {
        if (this.x === quaternion.x && this.y === quaternion.y && this.z === quaternion.z && this.w === quaternion.w) {
            return this
        }
        const ct = this.dot(quaternion)
        const theta = Math.acos(ct)
        const st = Math.sqrt(1.0 - math.square(ct))
        const stt = Math.sin(t * theta) / st
        const somt = Math.sin((1.0 - t) * theta) / st
        const temp2 = new QuaternionImpl(quaternion)
        this.scale(somt)
        temp2.scale(stt)
        this.add(temp2)
        return this
    }

    /**
 * Gets the rotation axis and angle.
 */
    toAxisAndAngle(): { axis: Vec3Like; angle: number } {
        const retAxis = new math.Vec3()
        const tempAngle = Math.acos(this.w)
        const scale = Math.sqrt(math.square(this.x) + math.square(this.y) + math.square(this.z))
        let retAngle: number
        if (((scale > -math.EPSILON) && scale < math.EPSILON) ||
            (scale < 2 * Math.PI + math.EPSILON && scale > 2 * Math.PI - math.EPSILON)) {
            retAngle = 0.0
            retAxis.x = 0.0
            retAxis.y = 0.0
            retAxis.z = 1.0
        } else {
            retAngle = tempAngle * 2.0
            retAxis.x = this.x / scale
            retAxis.y = this.y / scale
            retAxis.z = this.z / scale
            retAxis.normalize()
        }
        return { axis: retAxis, angle: retAngle }
    }

    /**
 * Scales all four components.
 */
    scale(s: number): QuaternionLike {
        this.x *= s
        this.y *= s
        this.z *= s
        this.w *= s
        return this
    }

    /**
 * Assigns from the given quaternion.
 */
    assignFrom(quaternion: QuaternionLike): QuaternionLike {
        this.x = quaternion.x
        this.y = quaternion.y
        this.z = quaternion.z
        this.w = quaternion.w
        return this
    }

    /**
 * Adds the given quaternion.
 */
    add(quaternion: QuaternionLike): QuaternionLike {
        this.x += quaternion.x
        this.y += quaternion.y
        this.z += quaternion.z
        this.w += quaternion.w
        return this
    }

    /**
 * Multiplies the current quaternion by a 3D vector.
 */
    multiplyVec3(vec: Vec3Like): Vec3Like {
        const x = this.x
        const y = this.y
        const z = this.z
        const retVec = new math.Vec3(vec)
        const uv = new math.Vec3(x, y, z)
        const uuv = new math.Vec3(x, y, z)
        uv.cross(vec)
        uuv.cross(uv)
        // Fix a legacy typo: `q.w` used an undefined `q`; use `this.w` instead.
        uv.scale(2.0 * this.w)
        uuv.scale(2.0)
        retVec.add(uv)
        retVec.add(uuv)
        return retVec
    }

    /**
 * Builds a quaternion from a 3x3 rotation matrix.
 */
    static rotationMatrix(mat3: Mat3Like | null): QuaternionLike | null {
        if (!mat3) return null
        let x: number
        let y: number
        let z: number
        let w: number
        const mat = mat3.mat
        let scale = 0.0

        // Fix a legacy typo: `var pMatrix = m4x4[0]` read a sparse-array hole,
        // later code indexes `pMatrix[0/5/10]`, so use the full m4x4 here.
        const m4x4: number[] = []
        m4x4[0] = mat[0]
        m4x4[1] = mat[3]
        m4x4[2] = mat[6]
        m4x4[4] = mat[1]
        m4x4[5] = mat[4]
        m4x4[6] = mat[7]
        m4x4[8] = mat[2]
        m4x4[9] = mat[5]
        m4x4[10] = mat[8]
        m4x4[15] = 1
        const pMatrix = m4x4

        const diagonal = pMatrix[0] + pMatrix[5] + pMatrix[10] + 1
        if (diagonal > math.EPSILON) {
            scale = Math.sqrt(diagonal) * 2
            x = (pMatrix[9] - pMatrix[6]) / scale
            y = (pMatrix[2] - pMatrix[8]) / scale
            z = (pMatrix[4] - pMatrix[1]) / scale
            w = 0.25 * scale
        } else if (pMatrix[0] > pMatrix[5] && pMatrix[0] > pMatrix[10]) {
            scale = Math.sqrt(1.0 + pMatrix[0] - pMatrix[5] - pMatrix[10]) * 2.0
            x = 0.25 * scale
            y = (pMatrix[4] + pMatrix[1]) / scale
            z = (pMatrix[2] + pMatrix[8]) / scale
            w = (pMatrix[9] - pMatrix[6]) / scale
        } else if (pMatrix[5] > pMatrix[10]) {
            scale = Math.sqrt(1.0 + pMatrix[5] - pMatrix[0] - pMatrix[10]) * 2.0
            x = (pMatrix[4] + pMatrix[1]) / scale
            y = 0.25 * scale
            z = (pMatrix[9] + pMatrix[6]) / scale
            w = (pMatrix[2] - pMatrix[8]) / scale
        } else {
            scale = Math.sqrt(1.0 + pMatrix[10] - pMatrix[0] - pMatrix[5]) * 2.0
            x = (pMatrix[2] + pMatrix[8]) / scale
            y = (pMatrix[9] + pMatrix[6]) / scale
            z = 0.25 * scale
            w = (pMatrix[4] - pMatrix[1]) / scale
        }
        return new QuaternionImpl(x, y, z, w)
    }

    /**
 * Builds a quaternion from yaw/pitch/roll in degrees.
 */
    static rotationYawPitchRoll(yaw: number, pitch: number, roll: number): QuaternionLike {
        const ex = degreesToRadians(pitch) / 2.0
        const ey = degreesToRadians(yaw) / 2.0
        const ez = degreesToRadians(roll) / 2.0
        const cr = Math.cos(ex)
        const cp = Math.cos(ey)
        const cy = Math.cos(ez)
        const sr = Math.sin(ex)
        const sp = Math.sin(ey)
        const sy = Math.sin(ez)
        const cpcy = cp * cy
        const spsy = sp * sy

        const ret = new QuaternionImpl()
        ret.w = cr * cpcy + sr * spsy
        ret.x = sr * cpcy - cr * spsy
        ret.y = cr * sp * cy + sr * cp * sy
        ret.z = cr * cp * sy - sr * sp * cy
        ret.normalize()
        return ret
    }

    /**
 * Builds the shortest-arc quaternion rotating vec1 to vec2.
 */
    static rotationBetweenVec3(vec1: Vec3Like, vec2: Vec3Like, fallback: Vec3Like): QuaternionLike {
        const v1 = new math.Vec3(vec1)
        const v2 = new math.Vec3(vec2)
        v1.normalize()
        v2.normalize()
        const a = v1.dot(v2)
        const quaternion = new QuaternionImpl()

        if (a >= 1.0) {
            quaternion.identity()
            return quaternion
        }

        if (a < (1e-6 - 1.0)) {
            if (Math.abs(fallback.lengthSq()) < math.EPSILON) {
                quaternion.rotationAxis(fallback, Math.PI)
            } else {
                const axis = new math.Vec3(1.0, 0.0, 0.0)
                axis.cross(vec1)
                if (Math.abs(axis.lengthSq()) < math.EPSILON) {
                    axis.fill(0.0, 1.0, 0.0)
                    axis.cross(vec1)
                }
                axis.normalize()
                quaternion.rotationAxis(axis, Math.PI)
            }
        } else {
            const s = Math.sqrt((1 + a) * 2)
            const invs = 1 / s
            v1.cross(v2)
            quaternion.x = v1.x * invs
            quaternion.y = v1.y * invs
            quaternion.z = v1.z * invs
            quaternion.w = s * 0.5
            quaternion.normalize()
        }
        return quaternion
    }
}

/**
 * Exported alias of the quaternion constructor.
 */
export const kmQuaternion = QuaternionImpl

math.Quaternion = QuaternionImpl
