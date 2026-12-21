import { math } from './Utility.js'
import type { Mat3Like, Vec2, Vec2Like } from './Utility.js'

/**
 * 2D vector implementation preserving the legacy `math.Vec2` instance and static API.
 */
class Vec2Impl implements Vec2 {
    x: number
    y: number

    constructor(x?: Vec2Like | number, y?: number) {
        if (y === undefined) {
            this.x = x ? (x as Vec2Like).x || 0 : 0
            this.y = x ? (x as Vec2Like).y || 0 : 0
        } else {
            this.x = (x as number) || 0
            this.y = y || 0
        }
    }

    fill(x: number, y: number): void {
        this.x = x
        this.y = y
    }

    length(): number {
        return Math.sqrt(math.square(this.x) + math.square(this.y))
    }

    lengthSq(): number {
        return math.square(this.x) + math.square(this.y)
    }

    normalize(): Vec2 {
        const l = 1.0 / this.length()
        this.x *= l
        this.y *= l
        return this
    }

    add(vec: Vec2Like): Vec2 {
        this.x += vec.x
        this.y += vec.y
        return this
    }

    dot(vec: Vec2Like): number {
        return this.x * vec.x + this.y * vec.y
    }

    subtract(vec: Vec2Like): Vec2 {
        this.x -= vec.x
        this.y -= vec.y
        return this
    }

    transform(mat3: Mat3Like): Vec2 {
        const x = this.x
        const y = this.y
        this.x = x * mat3.mat[0] + y * mat3.mat[3] + mat3.mat[6]
        this.y = x * mat3.mat[1] + y * mat3.mat[4] + mat3.mat[7]
        return this
    }

    scale(s: number): Vec2 {
        this.x *= s
        this.y *= s
        return this
    }

    equals(vec: Vec2Like): boolean {
        return this.x < vec.x + math.EPSILON && this.x > vec.x - math.EPSILON &&
            this.y < vec.y + math.EPSILON && this.y > vec.y - math.EPSILON
    }

    static add(pOut: Vec2Like, pV1: Vec2Like, pV2: Vec2Like): Vec2Like {
        pOut.x = pV1.x + pV2.x
        pOut.y = pV1.y + pV2.y
        return pOut
    }

    static subtract(pOut: Vec2Like, pV1: Vec2Like, pV2: Vec2Like): Vec2Like {
        pOut.x = pV1.x - pV2.x
        pOut.y = pV1.y - pV2.y
        return pOut
    }

    static scale(pOut: Vec2Like, pIn: Vec2Like, s: number): Vec2Like {
        pOut.x = pIn.x * s
        pOut.y = pIn.y * s
        return pOut
    }
}

math.Vec2 = Vec2Impl
