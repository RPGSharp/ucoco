# Core Types API

> Generated from TSDoc comments in the source. Do not edit by hand.

## Symbols

## Acceleration

```ts
class Acceleration
```

Accelerometer reading.

<!-- source: core/platform/uTypes.ts -->

## BlendFunc

```ts
class BlendFunc
```

Texture blend function.

<!-- source: core/platform/uTypes.ts -->

## blendFuncDisable

```ts
function blendFuncDisable(): BlendFunc
```

Creates a blend function with blending disabled.

<!-- source: core/platform/uTypes.ts -->

## color

```ts
const color: ColorFactory
```

Creates a color from multiple arguments, an object, a hex string, or no arguments.

<!-- source: core/platform/uTypes.ts -->

## Color

```ts
class Color
```

RGBA color whose channels are packed in _val.

<!-- source: core/platform/uTypes.ts -->

## colorEqual

```ts
function colorEqual(color1: ColorLike, color2: ColorLike): boolean
```

Compares two colors for equality, ignoring alpha.

<!-- source: core/platform/uTypes.ts -->

## ColorFactory

```ts
interface ColorFactory
```

Color factory and its preset colors.

<!-- source: core/platform/uTypes.ts -->

## ColorLike

```ts
interface ColorLike
```

Generic color shape.

<!-- source: core/platform/uTypes.ts -->

## colorToHex

```ts
function colorToHex(value: ColorLike): string
```

Converts a color to a hex string.

<!-- source: core/platform/uTypes.ts -->

## DictionaryConstructor

```ts
interface DictionaryConstructor
```

Dictionary constructor interface.

<!-- source: core/platform/uTypes.ts -->

## DictionaryInstance

```ts
interface DictionaryInstance
```

Dictionary instance interface.

<!-- source: core/platform/uTypes.ts -->

## FontDefinition

```ts
class FontDefinition
```

Text definition supporting property overrides after construction.

<!-- source: core/platform/uTypes.ts -->

## hexToColor

```ts
function hexToColor(hex: string): Color
```

Converts a hex string to a color.

<!-- source: core/platform/uTypes.ts -->

## Quad2

```ts
class Quad2
```

Quadrilateral composed of four 2D vertices.

<!-- source: core/platform/uTypes.ts -->

## Quad2Like

```ts
interface Quad2Like
```

2D quadrilateral shape.

<!-- source: core/platform/uTypes.ts -->

## Quad3

```ts
class Quad3
```

Quadrilateral composed of four 3D vertices.

<!-- source: core/platform/uTypes.ts -->

## Quad3Like

```ts
interface Quad3Like
```

3D quadrilateral shape.

<!-- source: core/platform/uTypes.ts -->

## tex2

```ts
function tex2(u?: number, v?: number): Tex2F
```

Creates texture coordinates.

<!-- source: core/platform/uTypes.ts -->

## Tex2F

```ts
class Tex2F
```

Texture coordinates backed by a Float32Array view.

<!-- source: core/platform/uTypes.ts -->

## Tex2Like

```ts
interface Tex2Like
```

Texture coordinate shape.

<!-- source: core/platform/uTypes.ts -->

## TEXT_ALIGNMENT_CENTER

```ts
const TEXT_ALIGNMENT_CENTER: 1
```

Horizontal text alignment.

<!-- source: core/platform/uTypes.ts -->

## TEXT_ALIGNMENT_LEFT

```ts
const TEXT_ALIGNMENT_LEFT: 0
```

Horizontal text alignment.

<!-- source: core/platform/uTypes.ts -->

## TEXT_ALIGNMENT_RIGHT

```ts
const TEXT_ALIGNMENT_RIGHT: 2
```

Horizontal text alignment.

<!-- source: core/platform/uTypes.ts -->

## V2F_C4B_T2F

```ts
class V2F_C4B_T2F
```

2D vertex with WebGL color and texture coordinates.

<!-- source: core/platform/uTypes.ts -->

## V2F_C4B_T2F_Like

```ts
interface V2F_C4B_T2F_Like
```

2D vertex shape with color and texture coordinates.

<!-- source: core/platform/uTypes.ts -->

## V2F_C4B_T2F_Triangle

```ts
class V2F_C4B_T2F_Triangle
```

Triangle composed of three V2F_C4B_T2F vertices.

<!-- source: core/platform/uTypes.ts -->

## V2F_C4B_T2F_TriangleLike

```ts
interface V2F_C4B_T2F_TriangleLike
```

2D triangle shape.

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F

```ts
class V3F_C4B_T2F
```

3D vertex with WebGL color and texture coordinates.

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F_Like

```ts
interface V3F_C4B_T2F_Like
```

Vertex shape with color and texture coordinates.

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F_Quad

```ts
class V3F_C4B_T2F_Quad
```

Quadrilateral composed of four V3F_C4B_T2F vertices.

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F_QuadCopy

```ts
function V3F_C4B_T2F_QuadCopy(sourceQuad: V3F_C4B_T2F_QuadLike | null | undefined): V3F_C4B_T2F_QuadLike
```

Copies a quadrilateral into a plain-object snapshot.

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F_QuadLike

```ts
interface V3F_C4B_T2F_QuadLike
```

Quadrilateral shape with color and texture coordinates.

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F_QuadsCopy

```ts
function V3F_C4B_T2F_QuadsCopy(sourceQuads: readonly V3F_C4B_T2F_QuadLike[] | null | undefined): V3F_C4B_T2F_QuadLike[]
```

Copies quadrilateral snapshots in bulk.

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F_QuadZero

```ts
function V3F_C4B_T2F_QuadZero(): V3F_C4B_T2F_Quad
```

Creates a zeroed quadrilateral.

<!-- source: core/platform/uTypes.ts -->

## vertex2

```ts
function vertex2(x?: number, y?: number): Vertex2F
```

Creates a 2D vertex.

<!-- source: core/platform/uTypes.ts -->

## Vertex2F

```ts
class Vertex2F
```

2D vertex backed by a Float32Array view.

<!-- source: core/platform/uTypes.ts -->

## Vertex2Like

```ts
interface Vertex2Like
```

2D vertex shape.

<!-- source: core/platform/uTypes.ts -->

## vertex3

```ts
function vertex3(x?: number, y?: number, z?: number): Vertex3F
```

Creates a 3D vertex.

<!-- source: core/platform/uTypes.ts -->

## Vertex3F

```ts
class Vertex3F
```

3D vertex backed by a Float32Array view.

<!-- source: core/platform/uTypes.ts -->

## Vertex3Like

```ts
interface Vertex3Like
```

3D vertex shape.

<!-- source: core/platform/uTypes.ts -->

## VERTICAL_TEXT_ALIGNMENT_BOTTOM

```ts
const VERTICAL_TEXT_ALIGNMENT_BOTTOM: 2
```

Vertical text alignment.

<!-- source: core/platform/uTypes.ts -->

## VERTICAL_TEXT_ALIGNMENT_CENTER

```ts
const VERTICAL_TEXT_ALIGNMENT_CENTER: 1
```

Vertical text alignment.

<!-- source: core/platform/uTypes.ts -->

## VERTICAL_TEXT_ALIGNMENT_TOP

```ts
const VERTICAL_TEXT_ALIGNMENT_TOP: 0
```

Vertical text alignment.

<!-- source: core/platform/uTypes.ts -->

## WebGLColorConstructor

```ts
interface WebGLColorConstructor
```

WebGL color constructor interface, assigned once the WebGL renderer is ready.

<!-- source: core/platform/uTypes.ts -->
