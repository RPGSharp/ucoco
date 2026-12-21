import { onGameReady, onSysReady } from '../../RuntimeState.js'
import { isObject, isUndefined, director, _renderType, _renderContext, game } from '../../components/uBoot.js'
import { log, _LogInfos } from '../../components/uDebugger.js'
import { incGNumberOfDraws } from '../uDirector.js'
import { p, size, rect } from '../cocoa/uGeometry.js'
import type { Point, Size, Rect } from '../cocoa/uGeometry.js'
import { OPTIMIZE_BLEND_FUNC_FOR_PREMULTIPLIED_ALPHA } from './uConfig.js'

interface GameLike {
    EVENT_RENDERER_INITED: string
    RENDER_TYPE_WEBGL: number
    addEventListener(type: string, listener: () => void): void
}

interface SysLike {
    isMobile?: boolean
}

interface RenderContextLike {
    getError(): number
}

interface DirectorLike {
    _contentScaleFactor: number
}

interface GLProgramStateLike {
    apply(): void
}

interface ShaderProgramLike {
    setUniformForModelViewAndProjectionMatrixWithMat4(): void
}

interface DrawNodeLike {
    _shaderProgram?: ShaderProgramLike
    _glProgramState: GLProgramStateLike
}

/**
 * Invalid index.
 */
export const INVALID_INDEX = -1

/**
 * Pi.
 */
export const PI = Math.PI

/**
 * Maximum single-precision floating-point value.
 */
export const FLT_MAX = parseFloat('3.402823466e+38F')

/**
 * Smallest positive single-precision floating-point value.
 */
export const FLT_MIN = parseFloat('1.175494351e-38F')

/**
 * Degrees-to-radians conversion factor.
 */
export const RAD = PI / 180

/**
 * Radians-to-degrees conversion factor.
 */
export const DEG = 180 / PI

/**
 * Maximum unsigned integer value.
 */
export const UINT_MAX = 0xffffffff

/**
 * Swaps two values on an object by property name (legacy API).
 */
export function swap(x: string, y: string, ref: Record<string, unknown>): void {
    if (isObject(ref) && !isUndefined(ref.x) && !isUndefined(ref.y)) {
        const tmp = ref[x]
        ref[x] = ref[y]
        ref[y] = tmp
    } else {
        log(_LogInfos.swap)
    }
}

/**
 * Linear interpolation.
 */
export function lerp(a: number, b: number, r: number): number {
    return a + (b - a) * r
}

/**
 * Returns a random number between 0 and 0xffffff.
 */
export function rand(): number {
    return Math.random() * 0xffffff
}

/**
 * Returns a random number between -1 and 1.
 */
export function randomMinus1To1(): number {
    return (Math.random() - 0.5) * 2
}

/**
 * Returns a random number between 0 and 1.
 */
export const random0To1: () => number = Math.random

/**
 * Converts degrees to radians.
 */
export function degreesToRadians(angle: number): number {
    return angle * RAD
}

/**
 * Converts radians to degrees.
 */
export function radiansToDegrees(angle: number): number {
    return angle * DEG
}

/**
 * Converts radians to degrees (legacy spelling, deprecated).
 */
export function radiansToDegress(angle: number): number {
    log(_LogInfos.radiansToDegress)
    return angle * DEG
}

/**
 * Infinite repeat action marker.
 */
export const REPEAT_FOREVER = Number.MAX_VALUE - 1

/**
 * Sets up a node's shader and matrix state.
 */
export function nodeDrawSetup(node: DrawNodeLike): void {
    if (node._shaderProgram) {
        node._glProgramState.apply()
        node._shaderProgram.setUniformForModelViewAndProjectionMatrixWithMat4()
    }
}

/**
 * Enables default GL states (handled by the renderer on web).
 */
export function enableDefaultGLStates(): void {
    // Set by the renderer during initialization; kept as a compatibility entry.
}

/**
 * Disables default GL states (handled by the renderer on web).
 */
export function disableDefaultGLStates(): void {
    // Cleared by the renderer on teardown; kept as a compatibility entry.
}

/**
 * Increments the draw-call count.
 */
export function incrementGLDraws(addNumber: number): void {
    incGNumberOfDraws(addNumber)
}

/**
 * Single-precision floating-point epsilon.
 */
export const FLT_EPSILON = 0.0000001192092896

/**
 * Gets the current content scale factor.
 */
export function contentScaleFactor(): number {
    return (director as DirectorLike)._contentScaleFactor
}

/**
 * Converts a point from logical to physical pixels.
 */
export function pointPointsToPixels(points: Point): Point {
    const scale = contentScaleFactor()
    return p(points.x * scale, points.y * scale)
}

/**
 * Converts a point from physical to logical pixels.
 */
export function pointPixelsToPoints(pixels: Point): Point {
    const scale = contentScaleFactor()
    return p(pixels.x / scale, pixels.y / scale)
}

/**
 * Converts a point from physical to logical pixels into a target object.
 */
export function _pointPixelsToPointsOut(pixels: Point, outPoint: Point): void {
    const scale = contentScaleFactor()
    outPoint.x = pixels.x / scale
    outPoint.y = pixels.y / scale
}

/**
 * Converts a size from logical to physical pixels.
 */
export function sizePointsToPixels(sizeInPoints: Size): Size {
    const scale = contentScaleFactor()
    return size(sizeInPoints.width * scale, sizeInPoints.height * scale)
}

/**
 * Converts a size from physical to logical pixels.
 */
export function sizePixelsToPoints(sizeInPixels: Size): Size {
    const scale = contentScaleFactor()
    return size(sizeInPixels.width / scale, sizeInPixels.height / scale)
}

/**
 * Converts a size from physical to logical pixels into a target object.
 */
export function _sizePixelsToPointsOut(sizeInPixels: Size, outSize: Size): void {
    const scale = contentScaleFactor()
    outSize.width = sizeInPixels.width / scale
    outSize.height = sizeInPixels.height / scale
}

/**
 * Converts a rectangle from physical to logical pixels.
 */
export function rectPixelsToPoints(pixel: Rect): Rect {
    const scale = contentScaleFactor()
    return rect(pixel.x / scale, pixel.y / scale, pixel.width / scale, pixel.height / scale)
}

/**
 * Converts a rectangle from logical to physical pixels.
 */
export function rectPointsToPixels(point: Rect): Rect {
    const scale = contentScaleFactor()
    return rect(point.x * scale, point.y * scale, point.width * scale, point.height * scale)
}

/**
 * GL blending and texture constants.
 */
export const ONE = 1
export const ZERO = 0
export const SRC_ALPHA = 0x0302
export const SRC_ALPHA_SATURATE = 0x308
export const SRC_COLOR = 0x300
export const DST_ALPHA = 0x304
export const DST_COLOR = 0x306
export const ONE_MINUS_SRC_ALPHA = 0x0303
export const ONE_MINUS_SRC_COLOR = 0x301
export const ONE_MINUS_DST_ALPHA = 0x305
export const ONE_MINUS_DST_COLOR = 0x0307
export const ONE_MINUS_CONSTANT_ALPHA = 0x8004
export const ONE_MINUS_CONSTANT_COLOR = 0x8002
export const LINEAR = 0x2601
export const REPEAT = 0x2901
export const CLAMP_TO_EDGE = 0x812f
export const MIRRORED_REPEAT = 0x8370

/**
 * Default blend source factor; switches to ONE when WebGL premultiplied-alpha optimization is enabled.
 */
export let BLEND_SRC: number = SRC_ALPHA

onGameReady((readyGame: GameLike) => {
    readyGame.addEventListener(readyGame.EVENT_RENDERER_INITED, () => {
        if (_renderType === readyGame.RENDER_TYPE_WEBGL
            && OPTIMIZE_BLEND_FUNC_FOR_PREMULTIPLIED_ALPHA) {
            BLEND_SRC = ONE
        }
    })
})

/**
 * Default blend destination factor.
 */
export const BLEND_DST = ONE_MINUS_SRC_ALPHA

/**
 * Checks WebGL errors and logs them to the console.
 */
export function checkGLErrorDebug(): void {
    if (_renderType === (game as GameLike).RENDER_TYPE_WEBGL) {
        const error = (_renderContext as RenderContextLike).getError()
        if (error) {
            log(_LogInfos.checkGLErrorDebug, error)
        }
    }
}

/**
 * Device orientation.
 */
export const ORIENTATION_PORTRAIT = 1
export const ORIENTATION_LANDSCAPE = 2
export const ORIENTATION_AUTO = 3

/**
 * Concurrent HTTP request limit; raised on mobile once sys is ready.
 */
export let CONCURRENCY_HTTP_REQUEST_COUNT: number = 0

onSysReady((readySys: SysLike) => {
    CONCURRENCY_HTTP_REQUEST_COUNT = readySys.isMobile ? 20 : 0
})

/**
 * Maximum vertices per batch draw.
 */
export const BATCH_VERTEX_COUNT = 2000

/**
 * Vertex attribute flags.
 */
export const VERTEX_ATTRIB_FLAG_NONE = 0
export const VERTEX_ATTRIB_FLAG_POSITION = 1 << 0
export const VERTEX_ATTRIB_FLAG_COLOR = 1 << 1
export const VERTEX_ATTRIB_FLAG_TEX_COORDS = 1 << 2
export const VERTEX_ATTRIB_FLAG_POS_COLOR_TEX = VERTEX_ATTRIB_FLAG_POSITION
    | VERTEX_ATTRIB_FLAG_COLOR
    | VERTEX_ATTRIB_FLAG_TEX_COORDS

/**
 * GL state set.
 */
export const GL_ALL = 0

/**
 * Vertex attribute indices.
 */
export const VERTEX_ATTRIB_POSITION = 0
export const VERTEX_ATTRIB_COLOR = 1
export const VERTEX_ATTRIB_TEX_COORDS = 2
export const VERTEX_ATTRIB_MAX = 7

/**
 * Uniform indices.
 */
export const UNIFORM_PMATRIX = 0
export const UNIFORM_MVMATRIX = 1
export const UNIFORM_MVPMATRIX = 2
export const UNIFORM_TIME = 3
export const UNIFORM_SINTIME = 4
export const UNIFORM_COSTIME = 5
export const UNIFORM_RANDOM01 = 6
export const UNIFORM_SAMPLER = 7
export const UNIFORM_MAX = 8

/**
 * Shader name.
 */
export const SHADER_POSITION_TEXTURECOLOR = 'ShaderPositionTextureColor'
export const SHADER_SPRITE_POSITION_TEXTURECOLOR = 'ShaderSpritePositionTextureColor'
export const SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY = 'ShaderSpritePositionTextureColorGray'
export const SHADER_POSITION_TEXTURECOLORALPHATEST = 'ShaderPositionTextureColorAlphaTest'
export const SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST = 'ShaderSpritePositionTextureColorAlphaTest'
export const SHADER_POSITION_COLOR = 'ShaderPositionColor'
export const SHADER_SPRITE_POSITION_COLOR = 'ShaderSpritePositionColor'
export const SHADER_POSITION_TEXTURE = 'ShaderPositionTexture'
export const SHADER_POSITION_TEXTURE_UCOLOR = 'ShaderPositionTextureUColor'
export const SHADER_POSITION_TEXTUREA8COLOR = 'ShaderPositionTextureA8Color'
export const SHADER_POSITION_UCOLOR = 'ShaderPositionUColor'
export const SHADER_POSITION_LENGTHTEXTURECOLOR = 'ShaderPositionLengthTextureColor'

/**
 * Uniform variable names.
 */
export const UNIFORM_PMATRIX_S = 'CC_PMatrix'
export const UNIFORM_MVMATRIX_S = 'CC_MVMatrix'
export const UNIFORM_MVPMATRIX_S = 'CC_MVPMatrix'
export const UNIFORM_TIME_S = 'CC_Time'
export const UNIFORM_SINTIME_S = 'CC_SinTime'
export const UNIFORM_COSTIME_S = 'CC_CosTime'
export const UNIFORM_RANDOM01_S = 'CC_Random01'
export const UNIFORM_SAMPLER_S = 'CC_Texture0'
export const UNIFORM_ALPHA_TEST_VALUE_S = 'CC_alpha_value'

/**
 * Vertex attribute variable names.
 */
export const ATTRIBUTE_NAME_COLOR = 'a_color'
export const ATTRIBUTE_NAME_POSITION = 'a_position'
export const ATTRIBUTE_NAME_TEX_COORD = 'a_texCoord'
export const ATTRIBUTE_NAME_MVMAT = 'a_mvMatrix'

/**
 * Default size and label of a menu item.
 */
export const ITEM_SIZE = 32
export const CURRENT_ITEM = 0xc0c05001
export const ZOOM_ACTION_TAG = 0xc0c05002
export const NORMAL_TAG = 8801
export const SELECTED_TAG = 8802
export const DISABLE_TAG = 8803

/**
 * Checks whether all elements of an array have the given type.
 */
export function arrayVerifyType(arr: readonly unknown[] | null | undefined, type: Function): boolean {
    if (arr && arr.length > 0) {
        for (let i = 0; i < arr.length; i++) {
            if (!(arr[i] instanceof type)) {
                log('element type is wrong!')
                return false
            }
        }
    }
    return true
}

/**
 * Removes the first matching item from an array.
 */
export function arrayRemoveObject<T>(arr: T[], delObj: T): void {
    for (let i = 0, l = arr.length; i < l; i++) {
        if (arr[i] === delObj) {
            arr.splice(i, 1)
            break
        }
    }
}

/**
 * Removes all items matching minusArr from an array.
 */
export function arrayRemoveArray<T>(arr: T[], minusArr: readonly T[]): void {
    for (let i = 0, l = minusArr.length; i < l; i++) {
        arrayRemoveObject(arr, minusArr[i])
    }
}

/**
 * Inserts a group of elements at the given index.
 */
export function arrayAppendObjectsToIndex<T>(arr: T[], addObjs: readonly T[], index: number): T[] {
    arr.splice(index, 0, ...addObjs)
    return arr
}

/**
 * Copies array elements into a new array.
 */
export function copyArray<T>(arr: readonly T[]): T[] {
    const len = arr.length
    const result = new Array<T>(len)
    for (let i = 0; i < len; i += 1) {
        result[i] = arr[i]
    }
    return result
}
