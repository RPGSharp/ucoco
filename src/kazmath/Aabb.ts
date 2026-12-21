import { math } from './Utility.js'
import type { AABBLike, Vec3Like } from './Utility.js'

/**
 * Axis-aligned bounding box implementation preserving the legacy `math.AABB` instance and static API.
 */
class AABBImpl implements AABBLike {
    min: Vec3Like
    max: Vec3Like

    constructor(min?: Vec3Like, max?: Vec3Like) {
        this.min = min || new math.Vec3()
        this.max = max || new math.Vec3()
    }

    containsPoint(point: Vec3Like): boolean {
        return point.x >= this.min.x && point.x <= this.max.x &&
            point.y >= this.min.y && point.y <= this.max.y &&
            point.z >= this.min.z && point.z <= this.max.z
    }

    assignFrom(aabb: AABBLike): void {
        this.min.assignFrom(aabb.min)
        this.max.assignFrom(aabb.max)
    }

    static containsPoint(point: Vec3Like, box: AABBLike): boolean {
        return point.x >= box.min.x && point.x <= box.max.x &&
            point.y >= box.min.y && point.y <= box.max.y &&
            point.z >= box.min.z && point.z <= box.max.z
    }

    static assign(pOut: AABBLike, pIn: AABBLike): AABBLike {
        pOut.min.assignFrom(pIn.min)
        pOut.max.assignFrom(pIn.max)
        return pOut
    }
}

math.AABB = AABBImpl
