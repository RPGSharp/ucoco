import { math } from './Utility.js'
import type { PlaneLike, Vec3Like, Vec4Like } from './Utility.js'

/**
 * Plane implementation preserving the legacy `math.Plane` constants, instance and static API.
 */
class PlaneImpl implements PlaneLike {
    a: number
    b: number
    c: number
    d: number

    constructor(a?: PlaneLike | number, b?: number, c?: number, d?: number) {
        if (a && b === undefined) {
            this.a = (a as PlaneLike).a
            this.b = (a as PlaneLike).b
            this.c = (a as PlaneLike).c
            this.d = (a as PlaneLike).d
        } else {
            this.a = (a as number) || 0
            this.b = b || 0
            this.c = c || 0
            this.d = d || 0
        }
    }

    dot(vec4: Vec4Like): number {
        return this.a * vec4.x + this.b * vec4.y + this.c * vec4.z + this.d * vec4.w
    }

    dotCoord(vec3: Vec3Like): number {
        return this.a * vec3.x + this.b * vec3.y + this.c * vec3.z + this.d
    }

    dotNormal(vec3: Vec3Like): number {
        return this.a * vec3.x + this.b * vec3.y + this.c * vec3.z
    }

    normalize(): PlaneLike {
        const n = new math.Vec3(this.a, this.b, this.c)
        const l = 1.0 / n.length()
        n.normalize()
        this.a = n.x
        this.b = n.y
        this.c = n.z
        this.d = this.d * l
        return this
    }

    classifyPoint(vec3: Vec3Like): number {
        const distance = this.a * vec3.x + this.b * vec3.y + this.c * vec3.z + this.d
        if (distance > 0.001) return PlaneImpl.POINT_INFRONT_OF_PLANE
        if (distance < -0.001) return PlaneImpl.POINT_BEHIND_PLANE
        return PlaneImpl.POINT_ON_PLANE
    }

    static LEFT = 0
    static RIGHT = 1
    static BOTTOM = 2
    static TOP = 3
    static NEAR = 4
    static FAR = 5
    static POINT_INFRONT_OF_PLANE = 0
    static POINT_BEHIND_PLANE = 1
    static POINT_ON_PLANE = 2

    static fromPointNormal(point: Vec3Like, normal: Vec3Like): PlaneLike {
        return new PlaneImpl(normal.x, normal.y, normal.z, -normal.dot(point))
    }

    static fromPoints(v1: Vec3Like, v2: Vec3Like, v3: Vec3Like): PlaneLike {
        const side1 = new math.Vec3(v2)
        const side2 = new math.Vec3(v3)
        const plane = new PlaneImpl()
        side1.subtract(v1)
        side2.subtract(v1)
        side1.cross(side2)
        side1.normalize()
        plane.a = side1.x
        plane.b = side1.y
        plane.c = side1.z
        plane.d = side1.scale(-1.0).dot(v1)
        return plane
    }
}

/**
 * Exported alias of the plane constructor for direct use by other modules.
 */
export const kmPlane = PlaneImpl

math.Plane = PlaneImpl
