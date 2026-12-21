/**
 * Point constructor; prefer `p()` to create instances.
 */
export class Point {
    x: number
    y: number

    constructor(x?: number, y?: number) {
        this.x = x || 0
        this.y = y || 0
    }
}

/**
 * Size constructor; prefer `size()` to create instances.
 */
export class Size {
    width: number
    height: number

    constructor(width?: number, height?: number) {
        this.width = width || 0
        this.height = height || 0
    }
}

/**
 * Rect constructor; prefer `rect()` to create instances.
 */
export class Rect {
    x: number
    y: number
    width: number
    height: number

    constructor(x?: number, y?: number, width?: number, height?: number) {
        this.x = x || 0
        this.y = y || 0
        this.width = width || 0
        this.height = height || 0
    }
}

/**
 * Creates a point; accepts no arguments, a point to copy, or x/y.
 * @param value - Optional x coordinate or a point to copy
 * @param value - y coordinate
 * @returns A point object
 */
export function p(x?: Point | number, y?: number): Point {
    if (x === undefined) {
        return { x: 0, y: 0 }
    }
    if (y === undefined) {
        const src = x as Point
        return { x: src.x, y: src.y }
    }
    return { x: x as number, y }
}

/**
 * Checks whether two points are equal.
 */
export function pointEqualToPoint(point1: Point, point2: Point): boolean {
    return point1 && point2 && (point1.x === point2.x) && (point1.y === point2.y)
}

/**
 * Creates a size; accepts no arguments, a size to copy, or width/height.
 * @param value - Optional width or a size to copy
 * @param value - height
 * @returns A size object
 */
export function size(w?: Size | number, h?: number): Size {
    if (w === undefined) {
        return { width: 0, height: 0 }
    }
    if (h === undefined) {
        const src = w as Size
        return { width: src.width, height: src.height }
    }
    return { width: w as number, height: h }
}

/**
 * Checks whether two sizes are equal.
 */
export function sizeEqualToSize(size1: Size, size2: Size): boolean {
    return size1 && size2 && (size1.width === size2.width) && (size1.height === size2.height)
}

/**
 * Creates a rectangle; accepts no arguments, a rect to copy, or x/y/width/height.
 * @param value - Optional x coordinate or a rect to copy
 * @param value - y coordinate
 * @param value - width
 * @param value - height
 * @returns A rectangle object
 */
export function rect(x?: Rect | number, y?: number, w?: number, h?: number): Rect {
    if (x === undefined) {
        return { x: 0, y: 0, width: 0, height: 0 }
    }
    if (y === undefined) {
        const src = x as Rect
        return { x: src.x, y: src.y, width: src.width, height: src.height }
    }
    return { x: x as number, y, width: w as number, height: h as number }
}

/**
 * Local alias of `rect()` for rectangle helpers.
 */
function _uRect(...args: Parameters<typeof rect>): Rect {
    return rect(...args)
}

/**
 * Checks whether two rectangles are equal.
 */
export function rectEqualToRect(rect1: Rect, rect2: Rect): boolean {
    return rect1 && rect2 && (rect1.x === rect2.x) && (rect1.y === rect2.y)
        && (rect1.width === rect2.width) && (rect1.height === rect2.height)
}

/**
 * Checks whether a rectangle is zero-sized.
 */
export function _rectEqualToZero(value: Rect): boolean {
    return value && (value.x === 0) && (value.y === 0) && (value.width === 0) && (value.height === 0)
}

/**
 * Checks whether rect1 fully contains rect2.
 */
export function rectContainsRect(rect1: Rect, rect2: Rect): boolean {
    if (!rect1 || !rect2) {
        return false
    }
    return !((rect1.x >= rect2.x) || (rect1.y >= rect2.y)
        || (rect1.x + rect1.width <= rect2.x + rect2.width)
        || (rect1.y + rect1.height <= rect2.y + rect2.height))
}

/**
 * Returns the rightmost x value of a rectangle.
 */
export function rectGetMaxX(value: Rect): number {
    return value.x + value.width
}

/**
 * Returns the midpoint x value of a rectangle.
 */
export function rectGetMidX(value: Rect): number {
    return value.x + value.width / 2.0
}

/**
 * Returns the leftmost x value of a rectangle.
 */
export function rectGetMinX(value: Rect): number {
    return value.x
}

/**
 * Returns the topmost y value of a rectangle.
 */
export function rectGetMaxY(value: Rect): number {
    return value.y + value.height
}

/**
 * Returns the midpoint y value of a rectangle.
 */
export function rectGetMidY(value: Rect): number {
    return value.y + value.height / 2.0
}

/**
 * Returns the bottommost y value of a rectangle.
 */
export function rectGetMinY(value: Rect): number {
    return value.y
}

/**
 * Checks whether a rectangle contains a point.
 */
export function rectContainsPoint(value: Rect, point: Point): boolean {
    return (point.x >= rectGetMinX(value) && point.x <= rectGetMaxX(value)
        && point.y >= rectGetMinY(value) && point.y <= rectGetMaxY(value))
}

/**
 * Checks whether two rectangles intersect.
 */
export function rectIntersectsRect(ra: Rect, rb: Rect): boolean {
    const maxax = ra.x + ra.width
    const maxay = ra.y + ra.height
    const maxbx = rb.x + rb.width
    const maxby = rb.y + rb.height
    return !(maxax < rb.x || maxbx < ra.x || maxay < rb.y || maxby < ra.y)
}

/**
 * Checks whether two rectangles overlap.
 */
export function rectOverlapsRect(rectA: Rect, rectB: Rect): boolean {
    return !((rectA.x + rectA.width < rectB.x)
        || (rectB.x + rectB.width < rectA.x)
        || (rectA.y + rectA.height < rectB.y)
        || (rectB.y + rectB.height < rectA.y))
}

/**
 * Returns the smallest rectangle containing both source rectangles.
 * @param value - First rectangle
 * @param value - Second rectangle
 * @returns Smallest rectangle containing both
 */
export function rectUnion(rectA: Rect, rectB: Rect): Rect {
    const result = _uRect(0, 0, 0, 0)
    result.x = Math.min(rectA.x, rectB.x)
    result.y = Math.min(rectA.y, rectB.y)
    result.width = Math.max(rectA.x + rectA.width, rectB.x + rectB.width) - result.x
    result.height = Math.max(rectA.y + rectA.height, rectB.y + rectB.height) - result.y
    return result
}

/**
 * Returns the overlapping region of two rectangles.
 * @param value - First rectangle
 * @param value - Second rectangle
 * @returns Overlapping region
 */
export function rectIntersection(rectA: Rect, rectB: Rect): Rect {
    const intersection = rect(
        Math.max(rectGetMinX(rectA), rectGetMinX(rectB)),
        Math.max(rectGetMinY(rectA), rectGetMinY(rectB)),
        0, 0,
    )
    intersection.width = Math.min(rectGetMaxX(rectA), rectGetMaxX(rectB)) - rectGetMinX(intersection)
    intersection.height = Math.min(rectGetMaxY(rectA), rectGetMaxY(rectB)) - rectGetMinY(intersection)
    return intersection
}
