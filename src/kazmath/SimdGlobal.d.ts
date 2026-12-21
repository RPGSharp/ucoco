/**
 * Read-only type declarations for the deprecated experimental SIMD API.
 *
 * `SIMD.float32x4` never became a browser standard; `SIMD` is undefined in
 * modern runtimes. The declarations are kept for legacy exports
 * (`sys.useSIMD`, `kmMat4*SIMD`) and guarded by `typeof SIMD === 'undefined'`.
 * They emit no runtime code.
 */

interface Float32x4 {
    readonly x: number
    readonly y: number
    readonly z: number
    readonly w: number
}

interface Bool32x4 {
    readonly signMask: number
}

interface Float32x4Constructor {
    (x?: number, y?: number, z?: number, w?: number): Float32x4
    load(array: Float32Array | number[], offset: number): Float32x4
    store(array: Float32Array | number[], offset: number, value: Float32x4): void
    add(a: Float32x4, b: Float32x4): Float32x4
    sub(a: Float32x4, b: Float32x4): Float32x4
    mul(a: Float32x4, b: Float32x4): Float32x4
    div(a: Float32x4, b: Float32x4): Float32x4
    abs(a: Float32x4): Float32x4
    neg(a: Float32x4): Float32x4
    splat(value: number): Float32x4
    swizzle(a: Float32x4, x: number, y: number, z: number, w: number): Float32x4
    shuffle(a: Float32x4, b: Float32x4, x: number, y: number, z: number, w: number): Float32x4
    withW(a: Float32x4, w: number): Float32x4
    equal(a: Float32x4, b: Float32x4): Bool32x4
    lessThanOrEqual(a: Float32x4, b: Float32x4): Bool32x4
    reciprocalApproximation(a: Float32x4): Float32x4
    reciprocalSqrtApproximation(a: Float32x4): Float32x4
}

declare const SIMD: {
    readonly float32x4: Float32x4Constructor
}
