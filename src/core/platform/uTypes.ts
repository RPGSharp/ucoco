import { onGameReady } from '../../RuntimeState.js'
import { Class } from './uClass.js'
import { ONE, ZERO, ONE_MINUS_SRC_ALPHA, SRC_ALPHA } from './uMacro.js'
import { _renderType } from '../../components/uBoot.js'

interface GameLike {
    EVENT_RENDERER_INITED: string
    RENDER_TYPE_WEBGL: number
    addEventListener(type: string, listener: () => void): void
}

/**
 * Generic color shape.
 */
export interface ColorLike {
    r: number
    g: number
    b: number
    a: number
}

/**
 * 2D vertex shape.
 */
export interface Vertex2Like {
    x: number
    y: number
}

/**
 * 3D vertex shape.
 */
export interface Vertex3Like {
    x: number
    y: number
    z: number
}

/**
 * Texture coordinate shape.
 */
export interface Tex2Like {
    u: number
    v: number
}

/**
 * 2D quadrilateral shape.
 */
export interface Quad2Like {
    tl: Vertex2Like
    tr: Vertex2Like
    bl: Vertex2Like
    br: Vertex2Like
}

/**
 * 3D quadrilateral shape.
 */
export interface Quad3Like {
    bl: Vertex3Like
    br: Vertex3Like
    tl: Vertex3Like
    tr: Vertex3Like
}

/**
 * Vertex shape with color and texture coordinates.
 */
export interface V3F_C4B_T2F_Like {
    vertices: Vertex3Like
    colors: ColorLike
    texCoords: Tex2Like
}

/**
 * Quadrilateral shape with color and texture coordinates.
 */
export interface V3F_C4B_T2F_QuadLike {
    tl: V3F_C4B_T2F_Like
    bl: V3F_C4B_T2F_Like
    tr: V3F_C4B_T2F_Like
    br: V3F_C4B_T2F_Like
}

/**
 * 2D vertex shape with color and texture coordinates.
 */
export interface V2F_C4B_T2F_Like {
    vertices: Vertex2Like
    colors: ColorLike
    texCoords: Tex2Like
}

/**
 * 2D triangle shape.
 */
export interface V2F_C4B_T2F_TriangleLike {
    a: V2F_C4B_T2F_Like
    b: V2F_C4B_T2F_Like
    c: V2F_C4B_T2F_Like
}

/**
 * RGBA color whose channels are packed in `_val`.
 */
export class Color implements ColorLike {
    _val: number

    constructor(r?: number, g?: number, b?: number, a?: number) {
        const red = r || 0
        const green = g || 0
        const blue = b || 0
        const alpha = typeof a === 'number' ? a : 255
        this._val = ((red << 24) >>> 0) + (green << 16) + (blue << 8) + alpha
    }

    _getR(): number {
        return (this._val & 0xff000000) >>> 24
    }

    _setR(value: number): void {
        this._val = (this._val & 0x00ffffff) | ((value << 24) >>> 0)
    }

    _getG(): number {
        return (this._val & 0x00ff0000) >> 16
    }

    _setG(value: number): void {
        this._val = (this._val & 0xff00ffff) | (value << 16)
    }

    _getB(): number {
        return (this._val & 0x0000ff00) >> 8
    }

    _setB(value: number): void {
        this._val = (this._val & 0xffff00ff) | (value << 8)
    }

    _getA(): number {
        return this._val & 0x000000ff
    }

    _setA(value: number): void {
        this._val = (this._val & 0xffffff00) | value
    }

    get r(): number { return this._getR() }
    set r(value: number) { this._setR(value) }
    get g(): number { return this._getG() }
    set g(value: number) { this._setG(value) }
    get b(): number { return this._getB() }
    set b(value: number) { this._setB(value) }
    get a(): number { return this._getA() }
    set a(value: number) { this._setA(value) }
}

/**
 * Color factory and its preset colors.
 */
export interface ColorFactory {
    (r?: number | string | ColorLike, g?: number, b?: number, a?: number): Color
    WHITE: Color
    YELLOW: Color
    BLUE: Color
    GREEN: Color
    RED: Color
    MAGENTA: Color
    BLACK: Color
    ORANGE: Color
    GRAY: Color
    _getWhite(): Color
    _getYellow(): Color
    _getBlue(): Color
    _getGreen(): Color
    _getRed(): Color
    _getMagenta(): Color
    _getBlack(): Color
    _getOrange(): Color
    _getGray(): Color
}

/**
 * Converts a hex string to a color.
 */
export function hexToColor(hex: string): Color {
    const value = parseInt(hex.replace(/^#?/, '0x'))
    const r = value >> 16
    const g = (value >> 8) % 256
    const b = value % 256
    return new Color(r, g, b)
}

/**
 * Converts a color to a hex string.
 */
export function colorToHex(value: ColorLike): string {
    const hR = value.r.toString(16)
    const hG = value.g.toString(16)
    const hB = value.b.toString(16)
    return '#'
        + (value.r < 16 ? `0${hR}` : hR)
        + (value.g < 16 ? `0${hG}` : hG)
        + (value.b < 16 ? `0${hB}` : hB)
}

function createColor(r?: number | string | ColorLike, g?: number, b?: number, a?: number): Color {
    if (r === undefined) {
        return new Color(0, 0, 0, 255)
    }
    if (typeof r === 'object') {
        return new Color(r.r, r.g, r.b, r.a == null ? 255 : r.a)
    }
    if (typeof r === 'string') {
        return hexToColor(r)
    }
    return new Color(r, g, b, a == null ? 255 : a)
}

const colorFactory = createColor as ColorFactory

colorFactory._getWhite = () => createColor(255, 255, 255)
colorFactory._getYellow = () => createColor(255, 255, 0)
colorFactory._getBlue = () => createColor(0, 0, 255)
colorFactory._getGreen = () => createColor(0, 255, 0)
colorFactory._getRed = () => createColor(255, 0, 0)
colorFactory._getMagenta = () => createColor(255, 0, 255)
colorFactory._getBlack = () => createColor(0, 0, 0)
colorFactory._getOrange = () => createColor(255, 127, 0)
colorFactory._getGray = () => createColor(166, 166, 166)

Object.defineProperties(colorFactory, {
    WHITE: { enumerable: false, configurable: true, get: () => colorFactory._getWhite() },
    YELLOW: { enumerable: false, configurable: true, get: () => colorFactory._getYellow() },
    BLUE: { enumerable: false, configurable: true, get: () => colorFactory._getBlue() },
    GREEN: { enumerable: false, configurable: true, get: () => colorFactory._getGreen() },
    RED: { enumerable: false, configurable: true, get: () => colorFactory._getRed() },
    MAGENTA: { enumerable: false, configurable: true, get: () => colorFactory._getMagenta() },
    BLACK: { enumerable: false, configurable: true, get: () => colorFactory._getBlack() },
    ORANGE: { enumerable: false, configurable: true, get: () => colorFactory._getOrange() },
    GRAY: { enumerable: false, configurable: true, get: () => colorFactory._getGray() },
})

/**
 * Creates a color from multiple arguments, an object, a hex string, or no arguments.
 */
export const color: ColorFactory = colorFactory

/**
 * Compares two colors for equality, ignoring alpha.
 */
export function colorEqual(color1: ColorLike, color2: ColorLike): boolean {
    return color1.r === color2.r && color1.g === color2.g && color1.b === color2.b
}

/**
 * Accelerometer reading.
 */
export class Acceleration {
    x: number
    y: number
    z: number
    timestamp: number

    constructor(x?: number, y?: number, z?: number, timestamp?: number) {
        this.x = x || 0
        this.y = y || 0
        this.z = z || 0
        this.timestamp = timestamp || 0
    }
}

/**
 * 2D vertex backed by a Float32Array view.
 */
export class Vertex2F implements Vertex2Like {
    static BYTES_PER_ELEMENT = 8

    _arrayBuffer: ArrayBuffer
    _offset: number
    _view: Float32Array

    constructor(x?: number, y?: number, arrayBuffer?: ArrayBuffer, offset?: number) {
        this._arrayBuffer = arrayBuffer || new ArrayBuffer(Vertex2F.BYTES_PER_ELEMENT)
        this._offset = offset || 0
        this._view = new Float32Array(this._arrayBuffer, this._offset, 2)
        this._view[0] = x || 0
        this._view[1] = y || 0
    }

    _getX(): number { return this._view[0] }
    _setX(value: number): void { this._view[0] = value }
    _getY(): number { return this._view[1] }
    _setY(value: number): void { this._view[1] = value }

    get x(): number { return this._getX() }
    set x(value: number) { this._setX(value) }
    get y(): number { return this._getY() }
    set y(value: number) { this._setY(value) }
}

/**
 * 3D vertex backed by a Float32Array view.
 */
export class Vertex3F implements Vertex3Like {
    static BYTES_PER_ELEMENT = 12

    _arrayBuffer: ArrayBuffer
    _offset: number
    _view: Float32Array

    constructor(x?: number, y?: number, z?: number, arrayBuffer?: ArrayBuffer, offset?: number) {
        this._arrayBuffer = arrayBuffer || new ArrayBuffer(Vertex3F.BYTES_PER_ELEMENT)
        this._offset = offset || 0
        this._view = new Float32Array(this._arrayBuffer, this._offset, 3)
        this._view[0] = x || 0
        this._view[1] = y || 0
        this._view[2] = z || 0
    }

    _getX(): number { return this._view[0] }
    _setX(value: number): void { this._view[0] = value }
    _getY(): number { return this._view[1] }
    _setY(value: number): void { this._view[1] = value }
    _getZ(): number { return this._view[2] }
    _setZ(value: number): void { this._view[2] = value }

    get x(): number { return this._getX() }
    set x(value: number) { this._setX(value) }
    get y(): number { return this._getY() }
    set y(value: number) { this._setY(value) }
    get z(): number { return this._getZ() }
    set z(value: number) { this._setZ(value) }
}

/**
 * Texture coordinates backed by a Float32Array view.
 */
export class Tex2F implements Tex2Like {
    static BYTES_PER_ELEMENT = 8

    _arrayBuffer: ArrayBuffer
    _offset: number
    _view: Float32Array

    constructor(u?: number, v?: number, arrayBuffer?: ArrayBuffer, offset?: number) {
        this._arrayBuffer = arrayBuffer || new ArrayBuffer(Tex2F.BYTES_PER_ELEMENT)
        this._offset = offset || 0
        this._view = new Float32Array(this._arrayBuffer, this._offset, 2)
        this._view[0] = u || 0
        this._view[1] = v || 0
    }

    _getU(): number { return this._view[0] }
    _setU(value: number): void { this._view[0] = value }
    _getV(): number { return this._view[1] }
    _setV(value: number): void { this._view[1] = value }

    get u(): number { return this._getU() }
    set u(value: number) { this._setU(value) }
    get v(): number { return this._getV() }
    set v(value: number) { this._setV(value) }
}

/**
 * Quadrilateral composed of four 2D vertices.
 */
export class Quad2 implements Quad2Like {
    static BYTES_PER_ELEMENT = 32

    _arrayBuffer: ArrayBuffer
    _offset: number
    _tl: Vertex2F
    _tr: Vertex2F
    _bl: Vertex2F
    _br: Vertex2F

    constructor(tl?: Vertex2Like, tr?: Vertex2Like, bl?: Vertex2Like, br?: Vertex2Like, arrayBuffer?: ArrayBuffer, offset?: number) {
        this._arrayBuffer = arrayBuffer || new ArrayBuffer(Quad2.BYTES_PER_ELEMENT)
        this._offset = offset || 0
        let locOffset = this._offset
        const buffer = this._arrayBuffer
        const len = Vertex2F.BYTES_PER_ELEMENT
        this._tl = new Vertex2F(tl?.x, tl?.y, buffer, locOffset)
        locOffset += len
        this._tr = new Vertex2F(tr?.x, tr?.y, buffer, locOffset)
        locOffset += len
        this._bl = new Vertex2F(bl?.x, bl?.y, buffer, locOffset)
        locOffset += len
        this._br = new Vertex2F(br?.x, br?.y, buffer, locOffset)
    }

    _getTL(): Vertex2F { return this._tl }
    _setTL(value: Vertex2Like): void {
        this._tl._view[0] = value.x
        this._tl._view[1] = value.y
    }
    _getTR(): Vertex2F { return this._tr }
    _setTR(value: Vertex2Like): void {
        this._tr._view[0] = value.x
        this._tr._view[1] = value.y
    }
    _getBL(): Vertex2F { return this._bl }
    _setBL(value: Vertex2Like): void {
        this._bl._view[0] = value.x
        this._bl._view[1] = value.y
    }
    _getBR(): Vertex2F { return this._br }
    _setBR(value: Vertex2Like): void {
        this._br._view[0] = value.x
        this._br._view[1] = value.y
    }

    get tl(): Vertex2F { return this._getTL() }
    set tl(value: Vertex2Like) { this._setTL(value) }
    get tr(): Vertex2F { return this._getTR() }
    set tr(value: Vertex2Like) { this._setTR(value) }
    get bl(): Vertex2F { return this._getBL() }
    set bl(value: Vertex2Like) { this._setBL(value) }
    get br(): Vertex2F { return this._getBR() }
    set br(value: Vertex2Like) { this._setBR(value) }
}

/**
 * Quadrilateral composed of four 3D vertices.
 */
export class Quad3 implements Quad3Like {
    static BYTES_PER_ELEMENT = 48

    _arrayBuffer: ArrayBuffer
    _offset: number
    bl: Vertex3F
    br: Vertex3F
    tl: Vertex3F
    tr: Vertex3F

    constructor(bl?: Vertex3Like, br?: Vertex3Like, tl?: Vertex3Like, tr?: Vertex3Like, arrayBuffer?: ArrayBuffer, offset?: number) {
        this._arrayBuffer = arrayBuffer || new ArrayBuffer(Quad3.BYTES_PER_ELEMENT)
        this._offset = offset || 0
        let locOffset = this._offset
        const buffer = this._arrayBuffer
        const len = Vertex3F.BYTES_PER_ELEMENT
        this.bl = new Vertex3F(bl?.x, bl?.y, bl?.z, buffer, locOffset)
        locOffset += len
        this.br = new Vertex3F(br?.x, br?.y, br?.z, buffer, locOffset)
        locOffset += len
        this.tl = new Vertex3F(tl?.x, tl?.y, tl?.z, buffer, locOffset)
        locOffset += len
        this.tr = new Vertex3F(tr?.x, tr?.y, tr?.z, buffer, locOffset)
    }
}

/**
 * WebGL color constructor interface, assigned once the WebGL renderer is ready.
 */
export interface WebGLColorConstructor {
    new (r?: number, g?: number, b?: number, a?: number, arrayBuffer?: ArrayBuffer, offset?: number): ColorLike & { a_undefined?: boolean }
    BYTES_PER_ELEMENT: number
}

class WebGLColorImpl implements ColorLike {
    static BYTES_PER_ELEMENT = 4

    _arrayBuffer: ArrayBuffer
    _offset: number
    _view: Uint8Array
    a_undefined?: boolean

    constructor(r?: number, g?: number, b?: number, a?: number, arrayBuffer?: ArrayBuffer, offset?: number) {
        this._arrayBuffer = arrayBuffer || new ArrayBuffer(WebGLColorImpl.BYTES_PER_ELEMENT)
        this._offset = offset || 0
        this._view = new Uint8Array(this._arrayBuffer, this._offset, 4)
        this._view[0] = r || 0
        this._view[1] = g || 0
        this._view[2] = b || 0
        this._view[3] = a == null ? 255 : a
        if (a === undefined) {
            this.a_undefined = true
        }
    }

    _getR(): number { return this._view[0] }
    _setR(value: number): void { this._view[0] = value < 0 ? 0 : value }
    _getG(): number { return this._view[1] }
    _setG(value: number): void { this._view[1] = value < 0 ? 0 : value }
    _getB(): number { return this._view[2] }
    _setB(value: number): void { this._view[2] = value < 0 ? 0 : value }
    _getA(): number { return this._view[3] }
    _setA(value: number): void { this._view[3] = value < 0 ? 0 : value }

    get r(): number { return this._getR() }
    set r(value: number) { this._setR(value) }
    get g(): number { return this._getG() }
    set g(value: number) { this._setG(value) }
    get b(): number { return this._getB() }
    set b(value: number) { this._setB(value) }
    get a(): number { return this._getA() }
    set a(value: number) { this._setA(value) }
}

/**
 * WebGL-only color constructor; remains undefined with the Canvas renderer.
 */
export let _WebGLColor: WebGLColorConstructor | undefined

/**
 * 3D vertex with WebGL color and texture coordinates.
 */
export class V3F_C4B_T2F implements V3F_C4B_T2F_Like {
    static BYTES_PER_ELEMENT = 24

    _arrayBuffer: ArrayBuffer
    _offset: number
    _vertices: Vertex3F
    _colors: ColorLike
    _texCoords: Tex2F

    constructor(vertices?: Vertex3Like | null, colors?: ColorLike | null, texCoords?: Tex2Like | null, arrayBuffer?: ArrayBuffer, offset?: number) {
        this._arrayBuffer = arrayBuffer || new ArrayBuffer(V3F_C4B_T2F.BYTES_PER_ELEMENT)
        this._offset = offset || 0
        const buffer = this._arrayBuffer
        let locOffset = this._offset
        this._vertices = new Vertex3F(vertices?.x, vertices?.y, vertices?.z, buffer, locOffset)
        locOffset += Vertex3F.BYTES_PER_ELEMENT
        const WebGLColor = _WebGLColor!
        this._colors = colors
            ? new WebGLColor(colors.r, colors.g, colors.b, colors.a, buffer, locOffset)
            : new WebGLColor(0, 0, 0, 0, buffer, locOffset)
        locOffset += WebGLColor.BYTES_PER_ELEMENT
        this._texCoords = new Tex2F(texCoords?.u, texCoords?.v, buffer, locOffset)
    }

    _getVertices(): Vertex3F { return this._vertices }
    _setVertices(value: Vertex3Like): void {
        this._vertices._view[0] = value.x
        this._vertices._view[1] = value.y
        this._vertices._view[2] = value.z
    }
    _getColor(): ColorLike { return this._colors }
    _setColor(value: ColorLike): void {
        const view = this._colors as { _view?: Uint8Array }
        if (view._view) {
            view._view[0] = value.r
            view._view[1] = value.g
            view._view[2] = value.b
            view._view[3] = value.a
        } else {
            this._colors = { r: value.r, g: value.g, b: value.b, a: value.a }
        }
    }
    _getTexCoords(): Tex2F { return this._texCoords }
    _setTexCoords(value: Tex2Like): void {
        this._texCoords._view[0] = value.u
        this._texCoords._view[1] = value.v
    }

    get vertices(): Vertex3F { return this._getVertices() }
    set vertices(value: Vertex3Like) { this._setVertices(value) }
    get colors(): ColorLike { return this._getColor() }
    set colors(value: ColorLike) { this._setColor(value) }
    get texCoords(): Tex2F { return this._getTexCoords() }
    set texCoords(value: Tex2Like) { this._setTexCoords(value) }
}

/**
 * Quadrilateral composed of four V3F_C4B_T2F vertices.
 */
export class V3F_C4B_T2F_Quad implements V3F_C4B_T2F_QuadLike {
    static BYTES_PER_ELEMENT = 96

    _arrayBuffer: ArrayBuffer
    _offset: number
    _tl: V3F_C4B_T2F
    _bl: V3F_C4B_T2F
    _tr: V3F_C4B_T2F
    _br: V3F_C4B_T2F

    constructor(tl?: V3F_C4B_T2F_Like | null, bl?: V3F_C4B_T2F_Like | null, tr?: V3F_C4B_T2F_Like | null, br?: V3F_C4B_T2F_Like | null, arrayBuffer?: ArrayBuffer, offset?: number) {
        this._arrayBuffer = arrayBuffer || new ArrayBuffer(V3F_C4B_T2F_Quad.BYTES_PER_ELEMENT)
        this._offset = offset || 0
        let locOffset = this._offset
        const buffer = this._arrayBuffer
        const len = V3F_C4B_T2F.BYTES_PER_ELEMENT
        this._tl = new V3F_C4B_T2F(tl?.vertices, tl?.colors, tl?.texCoords, buffer, locOffset)
        locOffset += len
        this._bl = new V3F_C4B_T2F(bl?.vertices, bl?.colors, bl?.texCoords, buffer, locOffset)
        locOffset += len
        this._tr = new V3F_C4B_T2F(tr?.vertices, tr?.colors, tr?.texCoords, buffer, locOffset)
        locOffset += len
        this._br = new V3F_C4B_T2F(br?.vertices, br?.colors, br?.texCoords, buffer, locOffset)
    }

    _getTL(): V3F_C4B_T2F { return this._tl }
    _setTL(value: V3F_C4B_T2F_Like): void {
        this._tl.vertices = value.vertices
        this._tl.colors = value.colors
        this._tl.texCoords = value.texCoords
    }
    _getBL(): V3F_C4B_T2F { return this._bl }
    _setBL(value: V3F_C4B_T2F_Like): void {
        this._bl.vertices = value.vertices
        this._bl.colors = value.colors
        this._bl.texCoords = value.texCoords
    }
    _getTR(): V3F_C4B_T2F { return this._tr }
    _setTR(value: V3F_C4B_T2F_Like): void {
        this._tr.vertices = value.vertices
        this._tr.colors = value.colors
        this._tr.texCoords = value.texCoords
    }
    _getBR(): V3F_C4B_T2F { return this._br }
    _setBR(value: V3F_C4B_T2F_Like): void {
        this._br.vertices = value.vertices
        this._br.colors = value.colors
        this._br.texCoords = value.texCoords
    }
    _getArrayBuffer(): ArrayBuffer { return this._arrayBuffer }

    get tl(): V3F_C4B_T2F { return this._getTL() }
    set tl(value: V3F_C4B_T2F_Like) { this._setTL(value) }
    get tr(): V3F_C4B_T2F { return this._getTR() }
    set tr(value: V3F_C4B_T2F_Like) { this._setTR(value) }
    get bl(): V3F_C4B_T2F { return this._getBL() }
    set bl(value: V3F_C4B_T2F_Like) { this._setBL(value) }
    get br(): V3F_C4B_T2F { return this._getBR() }
    set br(value: V3F_C4B_T2F_Like) { this._setBR(value) }
    get arrayBuffer(): ArrayBuffer { return this._getArrayBuffer() }
}

/**
 * Creates a zeroed quadrilateral.
 */
export function V3F_C4B_T2F_QuadZero(): V3F_C4B_T2F_Quad {
    return new V3F_C4B_T2F_Quad()
}

/**
 * Copies a quadrilateral into a plain-object snapshot.
 */
export function V3F_C4B_T2F_QuadCopy(sourceQuad: V3F_C4B_T2F_QuadLike | null | undefined): V3F_C4B_T2F_QuadLike {
    if (!sourceQuad) {
        return V3F_C4B_T2F_QuadZero()
    }

    const copyVertex = (vertex: V3F_C4B_T2F_Like): V3F_C4B_T2F_Like => ({
        vertices: { x: vertex.vertices.x, y: vertex.vertices.y, z: vertex.vertices.z },
        colors: { r: vertex.colors.r, g: vertex.colors.g, b: vertex.colors.b, a: vertex.colors.a },
        texCoords: { u: vertex.texCoords.u, v: vertex.texCoords.v },
    })

    return {
        tl: copyVertex(sourceQuad.tl),
        bl: copyVertex(sourceQuad.bl),
        tr: copyVertex(sourceQuad.tr),
        br: copyVertex(sourceQuad.br),
    }
}

/**
 * Copies quadrilateral snapshots in bulk.
 */
export function V3F_C4B_T2F_QuadsCopy(sourceQuads: readonly V3F_C4B_T2F_QuadLike[] | null | undefined): V3F_C4B_T2F_QuadLike[] {
    if (!sourceQuads) {
        return []
    }
    return sourceQuads.map((quad) => V3F_C4B_T2F_QuadCopy(quad))
}

/**
 * 2D vertex with WebGL color and texture coordinates.
 */
export class V2F_C4B_T2F implements V2F_C4B_T2F_Like {
    static BYTES_PER_ELEMENT = 20

    _arrayBuffer: ArrayBuffer
    _offset: number
    _vertices: Vertex2F
    _colors: ColorLike
    _texCoords: Tex2F

    constructor(vertices?: Vertex2Like, colors?: ColorLike, texCoords?: Tex2Like, arrayBuffer?: ArrayBuffer, offset?: number) {
        this._arrayBuffer = arrayBuffer || new ArrayBuffer(V2F_C4B_T2F.BYTES_PER_ELEMENT)
        this._offset = offset || 0
        const buffer = this._arrayBuffer
        let locOffset = this._offset
        this._vertices = new Vertex2F(vertices?.x, vertices?.y, buffer, locOffset)
        locOffset += Vertex2F.BYTES_PER_ELEMENT
        const WebGLColor = _WebGLColor!
        this._colors = colors
            ? new WebGLColor(colors.r, colors.g, colors.b, colors.a, buffer, locOffset)
            : new WebGLColor(0, 0, 0, 0, buffer, locOffset)
        locOffset += WebGLColor.BYTES_PER_ELEMENT
        this._texCoords = new Tex2F(texCoords?.u, texCoords?.v, buffer, locOffset)
    }

    _getVertices(): Vertex2F { return this._vertices }
    _setVertices(value: Vertex2Like): void {
        this._vertices._view[0] = value.x
        this._vertices._view[1] = value.y
    }
    _getColor(): ColorLike { return this._colors }
    _setColor(value: ColorLike): void {
        const view = this._colors as { _view?: Uint8Array }
        if (view._view) {
            view._view[0] = value.r
            view._view[1] = value.g
            view._view[2] = value.b
            view._view[3] = value.a
        } else {
            this._colors = { r: value.r, g: value.g, b: value.b, a: value.a }
        }
    }
    _getTexCoords(): Tex2F { return this._texCoords }
    _setTexCoords(value: Tex2Like): void {
        this._texCoords._view[0] = value.u
        this._texCoords._view[1] = value.v
    }

    get vertices(): Vertex2F { return this._getVertices() }
    set vertices(value: Vertex2Like) { this._setVertices(value) }
    get colors(): ColorLike { return this._getColor() }
    set colors(value: ColorLike) { this._setColor(value) }
    get texCoords(): Tex2F { return this._getTexCoords() }
    set texCoords(value: Tex2Like) { this._setTexCoords(value) }
}

/**
 * Triangle composed of three V2F_C4B_T2F vertices.
 */
export class V2F_C4B_T2F_Triangle implements V2F_C4B_T2F_TriangleLike {
    static BYTES_PER_ELEMENT = 60

    _arrayBuffer: ArrayBuffer
    _offset: number
    _a: V2F_C4B_T2F
    _b: V2F_C4B_T2F
    _c: V2F_C4B_T2F

    constructor(a?: V2F_C4B_T2F_Like, b?: V2F_C4B_T2F_Like, c?: V2F_C4B_T2F_Like, arrayBuffer?: ArrayBuffer, offset?: number) {
        this._arrayBuffer = arrayBuffer || new ArrayBuffer(V2F_C4B_T2F_Triangle.BYTES_PER_ELEMENT)
        this._offset = offset || 0
        let locOffset = this._offset
        const buffer = this._arrayBuffer
        const len = V2F_C4B_T2F.BYTES_PER_ELEMENT
        this._a = new V2F_C4B_T2F(a?.vertices, a?.colors, a?.texCoords, buffer, locOffset)
        locOffset += len
        this._b = new V2F_C4B_T2F(b?.vertices, b?.colors, b?.texCoords, buffer, locOffset)
        locOffset += len
        this._c = new V2F_C4B_T2F(c?.vertices, c?.colors, c?.texCoords, buffer, locOffset)
    }

    _getA(): V2F_C4B_T2F { return this._a }
    _setA(value: V2F_C4B_T2F_Like): void {
        this._a.vertices = value.vertices
        this._a.colors = value.colors
        this._a.texCoords = value.texCoords
    }
    _getB(): V2F_C4B_T2F { return this._b }
    _setB(value: V2F_C4B_T2F_Like): void {
        this._b.vertices = value.vertices
        this._b.colors = value.colors
        this._b.texCoords = value.texCoords
    }
    _getC(): V2F_C4B_T2F { return this._c }
    _setC(value: V2F_C4B_T2F_Like): void {
        this._c.vertices = value.vertices
        this._c.colors = value.colors
        this._c.texCoords = value.texCoords
    }

    get a(): V2F_C4B_T2F { return this._getA() }
    set a(value: V2F_C4B_T2F_Like) { this._setA(value) }
    get b(): V2F_C4B_T2F { return this._getB() }
    set b(value: V2F_C4B_T2F_Like) { this._setB(value) }
    get c(): V2F_C4B_T2F { return this._getC() }
    set c(value: V2F_C4B_T2F_Like) { this._setC(value) }
}

/**
 * Creates a 2D vertex.
 */
export function vertex2(x?: number, y?: number): Vertex2F {
    return new Vertex2F(x, y)
}

/**
 * Creates a 3D vertex.
 */
export function vertex3(x?: number, y?: number, z?: number): Vertex3F {
    return new Vertex3F(x, y, z)
}

/**
 * Creates texture coordinates.
 */
export function tex2(u?: number, v?: number): Tex2F {
    return new Tex2F(u, v)
}

/**
 * Texture blend function.
 */
export class BlendFunc {
    src: number
    dst: number

    constructor(src1?: number, dst1?: number) {
        this.src = src1 as number
        this.dst = dst1 as number
    }

    static _disable(): BlendFunc { return new BlendFunc(ONE, ZERO) }
    static _alphaPremultiplied(): BlendFunc { return new BlendFunc(ONE, ONE_MINUS_SRC_ALPHA) }
    static _alphaNonPremultiplied(): BlendFunc { return new BlendFunc(SRC_ALPHA, ONE_MINUS_SRC_ALPHA) }
    static _additive(): BlendFunc { return new BlendFunc(SRC_ALPHA, ONE) }

    static get DISABLE(): BlendFunc { return BlendFunc._disable() }
    static get ALPHA_PREMULTIPLIED(): BlendFunc { return BlendFunc._alphaPremultiplied() }
    static get ALPHA_NON_PREMULTIPLIED(): BlendFunc { return BlendFunc._alphaNonPremultiplied() }
    static get ADDITIVE(): BlendFunc { return BlendFunc._additive() }
}

/**
 * Creates a blend function with blending disabled.
 */
export function blendFuncDisable(): BlendFunc {
    return new BlendFunc(ONE, ZERO)
}

/**
 * Horizontal text alignment.
 */
export const TEXT_ALIGNMENT_LEFT = 0
export const TEXT_ALIGNMENT_CENTER = 1
export const TEXT_ALIGNMENT_RIGHT = 2

/**
 * Vertical text alignment.
 */
export const VERTICAL_TEXT_ALIGNMENT_TOP = 0
export const VERTICAL_TEXT_ALIGNMENT_CENTER = 1
export const VERTICAL_TEXT_ALIGNMENT_BOTTOM = 2

/**
 * Dictionary instance interface.
 */
export interface DictionaryInstance {
    _keyMapTb: Record<string, unknown>
    _valueMapTb: Record<string, unknown>
    __currId: number
    __getKey(): string
    setObject(value: unknown, key: unknown): void
    objectForKey(key: unknown): unknown
    valueForKey(key: unknown): unknown
    removeObjectForKey(key: unknown): void
    removeObjectsForKeys(keys: readonly unknown[] | null | undefined): void
    allKeys(): unknown[]
    removeAllObjects(): void
    count(): number
}

/**
 * Dictionary constructor interface.
 */
export interface DictionaryConstructor {
    new (): DictionaryInstance
}

const dictionaryDefinition = {
    _keyMapTb: {} as Record<string, unknown>,
    _valueMapTb: {} as Record<string, unknown>,
    __currId: 0,

    ctor(this: DictionaryInstance): void {
        this._keyMapTb = {}
        this._valueMapTb = {}
        this.__currId = 2 << (0 | (Math.random() * 10))
    },

    __getKey(this: DictionaryInstance): string {
        this.__currId++
        return `key_${this.__currId}`
    },

    setObject(this: DictionaryInstance, value: unknown, key: unknown): void {
        if (key == null) {
            return
        }
        const keyId = this.__getKey()
        this._keyMapTb[keyId] = key
        this._valueMapTb[keyId] = value
    },

    objectForKey(this: DictionaryInstance, key: unknown): unknown {
        if (key == null) {
            return null
        }
        for (const keyId in this._keyMapTb) {
            if (this._keyMapTb[keyId] === key) {
                return this._valueMapTb[keyId]
            }
        }
        return null
    },

    valueForKey(this: DictionaryInstance, key: unknown): unknown {
        return this.objectForKey(key)
    },

    removeObjectForKey(this: DictionaryInstance, key: unknown): void {
        if (key == null) {
            return
        }
        for (const keyId in this._keyMapTb) {
            if (this._keyMapTb[keyId] === key) {
                delete this._valueMapTb[keyId]
                delete this._keyMapTb[keyId]
                return
            }
        }
    },

    removeObjectsForKeys(this: DictionaryInstance, keys: readonly unknown[] | null | undefined): void {
        if (keys == null) {
            return
        }
        for (let i = 0; i < keys.length; i++) {
            this.removeObjectForKey(keys[i])
        }
    },

    allKeys(this: DictionaryInstance): unknown[] {
        const keys: unknown[] = []
        for (const key in this._keyMapTb) {
            keys.push(this._keyMapTb[key])
        }
        return keys
    },

    removeAllObjects(this: DictionaryInstance): void {
        this._keyMapTb = {}
        this._valueMapTb = {}
    },

    count(this: DictionaryInstance): number {
        return this.allKeys().length
    },
}

/**
 * Dictionary container based on the Class system.
 */
export const _Dictionary = Class.extend(dictionaryDefinition) as unknown as DictionaryConstructor

/**
 * Text definition supporting property overrides after construction.
 */
export class FontDefinition {
    [key: string]: unknown

    fontName: string
    fontSize: number
    textAlign: number
    verticalAlign: number
    fillStyle: Color
    boundingWidth: number
    boundingHeight: number
    strokeEnabled: boolean
    strokeStyle: Color
    lineWidth: number
    lineHeight: string | number
    fontStyle: string
    fontWeight: string
    shadowEnabled: boolean
    shadowOffsetX: number
    shadowOffsetY: number
    shadowBlur: number
    shadowOpacity: number

    constructor(properties?: Record<string, unknown> | null) {
        this.fontName = 'Arial'
        this.fontSize = 12
        this.textAlign = TEXT_ALIGNMENT_CENTER
        this.verticalAlign = VERTICAL_TEXT_ALIGNMENT_TOP
        this.fillStyle = color(255, 255, 255, 255)
        this.boundingWidth = 0
        this.boundingHeight = 0
        this.strokeEnabled = false
        this.strokeStyle = color(255, 255, 255, 255)
        this.lineWidth = 1
        this.lineHeight = 'normal'
        this.fontStyle = 'normal'
        this.fontWeight = 'normal'
        this.shadowEnabled = false
        this.shadowOffsetX = 0
        this.shadowOffsetY = 0
        this.shadowBlur = 0
        this.shadowOpacity = 1.0

        if (properties && properties instanceof Object) {
            for (const key in properties) {
                this[key] = properties[key]
            }
        }
    }

    /**
 * Builds the font string used by Canvas.
 */
    _getCanvasFontStr(): string {
        const lineHeight = typeof this.lineHeight === 'string'
            ? this.lineHeight
            : `${this.lineHeight}px`
        return `${this.fontStyle} ${this.fontWeight} ${this.fontSize}px/${lineHeight} '${this.fontName}'`
    }
}

onGameReady((readyGame: GameLike) => {
    readyGame.addEventListener(readyGame.EVENT_RENDERER_INITED, () => {
        if (_renderType === readyGame.RENDER_TYPE_WEBGL) {
            _WebGLColor = WebGLColorImpl as unknown as WebGLColorConstructor
        }
    })
})
