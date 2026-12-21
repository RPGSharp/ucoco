import { math } from './Utility.js'
import type { Vec2, Vec2Like } from './Utility.js'

/**
 * Computes the outward normal of segment p1→p2 into normalOut.
 */
function calculateLineNormal(p1: Vec2Like, p2: Vec2Like, normalOut: Vec2): void {
    const tmp = new math.Vec2(p2)
    tmp.subtract(p1)
    normalOut.x = -tmp.y
    normalOut.y = tmp.x
    normalOut.normalize()
}

/**
 * 2D ray implementation preserving the legacy `math.Ray2` instance API.
 */
class Ray2Impl {
    start: Vec2Like
    dir: Vec2Like

    constructor(start?: Vec2Like, dir?: Vec2Like) {
        this.start = start || new math.Vec2()
        this.dir = dir || new math.Vec2()
    }

    fill(px: number, py: number, vx: number, vy: number): void {
        this.start.x = px
        this.start.y = py
        this.dir.x = vx
        this.dir.y = vy
    }

    intersectLineSegment(p1: Vec2Like, p2: Vec2Like, intersection: Vec2Like): boolean {
        const x1 = this.start.x
        const y1 = this.start.y
        const x2 = this.start.x + this.dir.x
        const y2 = this.start.y + this.dir.y
        const x3 = p1.x
        const y3 = p1.y
        const x4 = p2.x
        const y4 = p2.y

        const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1)
        if (denom > -math.EPSILON && denom < math.EPSILON) {
            return false
        }

        const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom
        const x = x1 + ua * (x2 - x1)
        const y = y1 + ua * (y2 - y1)

        if (x < Math.min(p1.x, p2.x) - math.EPSILON ||
            x > Math.max(p1.x, p2.x) + math.EPSILON ||
            y < Math.min(p1.y, p2.y) - math.EPSILON ||
            y > Math.max(p1.y, p2.y) + math.EPSILON) {
            return false
        }

        if (x < Math.min(x1, x2) - math.EPSILON ||
            x > Math.max(x1, x2) + math.EPSILON ||
            y < Math.min(y1, y2) - math.EPSILON ||
            y > Math.max(y1, y2) + math.EPSILON) {
            return false
        }

        intersection.x = x
        intersection.y = y
        return true
    }

    intersectTriangle(p1: Vec2Like, p2: Vec2Like, p3: Vec2Like, intersection: Vec2Like, normalOut?: Vec2Like): boolean {
        const intersect = new math.Vec2(0, 0)
        const finalIntersect = new math.Vec2(0, 0)
        const normal = new math.Vec2(0, 0)
        let distance = 10000.0
        let intersected = false

        const edges: Array<[Vec2Like, Vec2Like]> = [[p1, p2], [p2, p3], [p3, p1]]
        for (const [from, to] of edges) {
            if (!this.intersectLineSegment(from, to, intersect)) continue
            intersected = true
            const thisDistance = intersect.subtract(this.start).length()
            if (thisDistance < distance) {
                finalIntersect.x = intersect.x
                finalIntersect.y = intersect.y
                distance = thisDistance
                calculateLineNormal(from, to, normal)
            }
        }

        if (intersected) {
            intersection.x = finalIntersect.x
            intersection.y = finalIntersect.y
            if (normalOut) {
                normalOut.x = normal.x
                normalOut.y = normal.y
            }
        }
        return intersected
    }
}

math.Ray2 = Ray2Impl
