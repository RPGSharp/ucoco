import type { Point, Rect, Size } from './uGeometry.js'
import { rectGetMinY, rectGetMinX, rectGetMaxX, rectGetMaxY, rect } from './uGeometry.js'

/**
 * Affine transform matrix: [a c tx; b d ty; 0 0 1].
 */
export class AffineTransform {
    a: number
    b: number
    c: number
    d: number
    tx: number
    ty: number

    constructor(a: number, b: number, c: number, d: number, tx: number, ty: number) {
        this.a = a
        this.b = b
        this.c = c
        this.d = d
        this.tx = tx
        this.ty = ty
    }
}

/**
 * Creates an affine transform from six components.
 * @param value - a component
 * @param value - b component
 * @param value - c component
 * @param value - d component
 * @param value - x translation
 * @param value - y translation
 * @returns An affine transform
 */
export function affineTransformMake(a: number, b: number, c: number, d: number, tx: number, ty: number): AffineTransform {
    return { a, b, c, d, tx, ty }
}

/**
 * Applies an affine transform to a point; accepts (point, t) or (x, y, t).
 * @param value - A point or the x coordinate
 * @param value - A transform or the y coordinate
 * @param value - Transform in the (x, y, t) form
 * @returns The transformed point
 */
export function pointApplyAffineTransform(
    point: Point | number,
    transOrY: AffineTransform | number,
    t?: AffineTransform,
): Point {
    let x: number
    let y: number
    let transform: AffineTransform
    if (t === undefined) {
        transform = transOrY as AffineTransform
        x = (point as Point).x
        y = (point as Point).y
    } else {
        x = point as number
        y = transOrY as number
        transform = t
    }
    return { x: transform.a * x + transform.c * y + transform.tx, y: transform.b * x + transform.d * y + transform.ty }
}

/**
 * Applies an affine transform to a point (legacy internal API, to be removed).
 */
export function _pointApplyAffineTransform(x: number, y: number, t: AffineTransform): Point {
    return pointApplyAffineTransform(x, y, t)
}

/**
 * Applies an affine transform to a size.
 */
export function sizeApplyAffineTransform(size: Size, t: AffineTransform): Size {
    return { width: t.a * size.width + t.c * size.height, height: t.b * size.width + t.d * size.height }
}

/**
 * Creates an identity transform matrix.
 */
export function affineTransformMakeIdentity(): AffineTransform {
    return { a: 1.0, b: 0.0, c: 0.0, d: 1.0, tx: 0.0, ty: 0.0 }
}

/**
 * Creates an identity transform matrix (legacy alias, deprecated).
 */
export function affineTransformIdentity(): AffineTransform {
    return { a: 1.0, b: 0.0, c: 0.0, d: 1.0, tx: 0.0, ty: 0.0 }
}

/**
 * Applies an affine transform to a rect and returns the smallest enclosing rect.
 */
export function rectApplyAffineTransform(value: Rect, anAffineTransform: AffineTransform): Rect {
    const top = rectGetMinY(value)
    const left = rectGetMinX(value)
    const right = rectGetMaxX(value)
    const bottom = rectGetMaxY(value)

    const topLeft = pointApplyAffineTransform(left, top, anAffineTransform)
    const topRight = pointApplyAffineTransform(right, top, anAffineTransform)
    const bottomLeft = pointApplyAffineTransform(left, bottom, anAffineTransform)
    const bottomRight = pointApplyAffineTransform(right, bottom, anAffineTransform)

    const minX = Math.min(topLeft.x, topRight.x, bottomLeft.x, bottomRight.x)
    const maxX = Math.max(topLeft.x, topRight.x, bottomLeft.x, bottomRight.x)
    const minY = Math.min(topLeft.y, topRight.y, bottomLeft.y, bottomRight.y)
    const maxY = Math.max(topLeft.y, topRight.y, bottomLeft.y, bottomRight.y)

    return rect(minX, minY, maxX - minX, maxY - minY)
}

/**
 * Applies an affine transform to a rect in place.
 */
export function _rectApplyAffineTransformIn(value: Rect, anAffineTransform: AffineTransform): Rect {
    const top = rectGetMinY(value)
    const left = rectGetMinX(value)
    const right = rectGetMaxX(value)
    const bottom = rectGetMaxY(value)

    const topLeft = pointApplyAffineTransform(left, top, anAffineTransform)
    const topRight = pointApplyAffineTransform(right, top, anAffineTransform)
    const bottomLeft = pointApplyAffineTransform(left, bottom, anAffineTransform)
    const bottomRight = pointApplyAffineTransform(right, bottom, anAffineTransform)

    const minX = Math.min(topLeft.x, topRight.x, bottomLeft.x, bottomRight.x)
    const maxX = Math.max(topLeft.x, topRight.x, bottomLeft.x, bottomRight.x)
    const minY = Math.min(topLeft.y, topRight.y, bottomLeft.y, bottomRight.y)
    const maxY = Math.max(topLeft.y, topRight.y, bottomLeft.y, bottomRight.y)

    value.x = minX
    value.y = minY
    value.width = maxX - minX
    value.height = maxY - minY
    return value
}

/**
 * Appends a translation to a transform.
 */
export function affineTransformTranslate(t: AffineTransform, tx: number, ty: number): AffineTransform {
    return {
        a: t.a,
        b: t.b,
        c: t.c,
        d: t.d,
        tx: t.tx + t.a * tx + t.c * ty,
        ty: t.ty + t.b * tx + t.d * ty,
    }
}

/**
 * Appends a scale to a transform.
 */
export function affineTransformScale(t: AffineTransform, sx: number, sy: number): AffineTransform {
    return { a: t.a * sx, b: t.b * sx, c: t.c * sy, d: t.d * sy, tx: t.tx, ty: t.ty }
}

/**
 * Appends a rotation to a transform.
 */
export function affineTransformRotate(aTransform: AffineTransform, anAngle: number): AffineTransform {
    const fSin = Math.sin(anAngle)
    const fCos = Math.cos(anAngle)
    return {
        a: aTransform.a * fCos + aTransform.c * fSin,
        b: aTransform.b * fCos + aTransform.d * fSin,
        c: aTransform.c * fCos - aTransform.a * fSin,
        d: aTransform.d * fCos - aTransform.b * fSin,
        tx: aTransform.tx,
        ty: aTransform.ty,
    }
}

/**
 * Concatenates two transforms: t' = t1 * t2.
 * @param value - First transform
 * @param value - Second transform
 * @returns Concatenated transform
 */
export function affineTransformConcat(t1: AffineTransform, t2: AffineTransform): AffineTransform {
    return {
        a: t1.a * t2.a + t1.b * t2.c,
        b: t1.a * t2.b + t1.b * t2.d,
        c: t1.c * t2.a + t1.d * t2.c,
        d: t1.c * t2.b + t1.d * t2.d,
        tx: t1.tx * t2.a + t1.ty * t2.c + t2.tx,
        ty: t1.tx * t2.b + t1.ty * t2.d + t2.ty,
    }
}

/**
 * Concatenates two transforms in place into t1.
 */
export function affineTransformConcatIn(t1: AffineTransform, t2: AffineTransform): AffineTransform {
    const a = t1.a
    const b = t1.b
    const c = t1.c
    const d = t1.d
    const tx = t1.tx
    const ty = t1.ty
    t1.a = a * t2.a + b * t2.c
    t1.b = a * t2.b + b * t2.d
    t1.c = c * t2.a + d * t2.c
    t1.d = c * t2.b + d * t2.d
    t1.tx = tx * t2.a + ty * t2.c + t2.tx
    t1.ty = tx * t2.b + ty * t2.d + t2.ty
    return t1
}

/**
 * Checks whether two affine transforms are equal.
 */
export function affineTransformEqualToTransform(t1: AffineTransform, t2: AffineTransform): boolean {
    return (t1.a === t2.a) && (t1.b === t2.b) && (t1.c === t2.c)
        && (t1.d === t2.d) && (t1.tx === t2.tx) && (t1.ty === t2.ty)
}

/**
 * Computes the inverse of an affine transform.
 */
export function affineTransformInvert(t: AffineTransform): AffineTransform {
    const determinant = 1 / (t.a * t.d - t.b * t.c)
    return {
        a: determinant * t.d,
        b: -determinant * t.b,
        c: -determinant * t.c,
        d: determinant * t.a,
        tx: determinant * (t.c * t.ty - t.d * t.tx),
        ty: determinant * (t.b * t.tx - t.a * t.ty),
    }
}

/**
 * Computes the inverse of an affine transform into out.
 */
export function affineTransformInvertOut(t: AffineTransform, out: AffineTransform): void {
    const a = t.a
    const b = t.b
    const c = t.c
    const d = t.d
    const determinant = 1 / (a * d - b * c)
    out.a = determinant * d
    out.b = -determinant * b
    out.c = -determinant * c
    out.d = determinant * a
    out.tx = determinant * (c * t.ty - d * t.tx)
    out.ty = determinant * (b * t.tx - a * t.ty)
}
