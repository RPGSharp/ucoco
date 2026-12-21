import { math } from './Utility.js'
import type { Matrix4Like, Vec3Like } from './Utility.js'
import { defineGetterSetter } from '../core/platform/uClass.js'
import { sys } from '../components/uBoot.js'

/**
 * Set of methods replaceable by the SIMD switch.
 */
interface Matrix4SIMDSwappable {
    inverse(): Matrix4Like | null
    isIdentity(): boolean
    transpose(): Matrix4Like
    multiply(mat4: Matrix4Like): Matrix4Like
    getMat4MultiplyValue(mat4: Matrix4Like): Matrix4Like
    assignFrom(mat4: Matrix4Like): Matrix4Like
    equals(mat4: Matrix4Like): boolean
    lookAt(eyeVec: Vec3Like, centerVec: Vec3Like, upVec: Vec3Like): Matrix4Like
    inverseSIMD(): Matrix4Like
    isIdentitySIMD(): boolean
    transposeSIMD(): Matrix4Like
    multiplySIMD(mat4: Matrix4Like): Matrix4Like
    getMat4MultiplyValueSIMD(mat4: Matrix4Like): Matrix4Like
    assignFromSIMD(mat4: Matrix4Like): Matrix4Like
    equalsSIMD(mat4: Matrix4Like): boolean
    lookAtSIMD(eyeVec: Vec3Like, centerVec: Vec3Like, upVec: Vec3Like): Matrix4Like
}

interface Vec3SIMDSwappable {
    transformCoord(mat4: Matrix4Like): Vec3Like
    transformCoordSIMD(mat4: Matrix4Like): Vec3Like
}

let useSIMD = false

const mat4Proto = math.Matrix4.prototype as Matrix4Like & Matrix4SIMDSwappable
const mat4Inverse = mat4Proto.inverse
const mat4IsIdentity = mat4Proto.isIdentity
const mat4Transpose = mat4Proto.transpose
const mat4Multiply = mat4Proto.multiply
const mat4GetMat4MultiplyValue = mat4Proto.getMat4MultiplyValue
const mat4AssignFrom = mat4Proto.assignFrom
const mat4Equals = mat4Proto.equals
const mat4LookAt = mat4Proto.lookAt

const vec3Proto = math.Vec3.prototype as Vec3Like & Vec3SIMDSwappable
const vec3TransformCoord = vec3Proto.transformCoord

function isEnabledSIMD(): boolean {
    return useSIMD
}

/**
 * Switches the SIMD implementation; returns early when SIMD is unavailable (legacy guard).
 */
function enableSIMD(enable: boolean): void {
    if (typeof SIMD === 'undefined') {
        return
    }
    if (enable) {
        mat4Proto.inverse = mat4Proto.inverseSIMD
        mat4Proto.isIdentity = mat4Proto.isIdentitySIMD
        mat4Proto.transpose = mat4Proto.transposeSIMD
        mat4Proto.multiply = mat4Proto.multiplySIMD
        mat4Proto.getMat4MultiplyValue = mat4Proto.getMat4MultiplyValueSIMD
        mat4Proto.assignFrom = mat4Proto.assignFromSIMD
        mat4Proto.equals = mat4Proto.equalsSIMD
        mat4Proto.lookAt = mat4Proto.lookAtSIMD
        vec3Proto.transformCoord = vec3Proto.transformCoordSIMD
    } else {
        mat4Proto.inverse = mat4Inverse
        mat4Proto.isIdentity = mat4IsIdentity
        mat4Proto.transpose = mat4Transpose
        mat4Proto.multiply = mat4Multiply
        mat4Proto.getMat4MultiplyValue = mat4GetMat4MultiplyValue
        mat4Proto.assignFrom = mat4AssignFrom
        mat4Proto.equals = mat4Equals
        mat4Proto.lookAt = mat4LookAt
        vec3Proto.transformCoord = vec3TransformCoord
    }
    useSIMD = enable
}

defineGetterSetter(sys, 'useSIMD', isEnabledSIMD, enableSIMD)
