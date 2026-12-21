# Macros and Utilities API

> Generated from TSDoc comments in the source. Do not edit by hand.

## Symbols

## arrayAppendObjectsToIndex

```ts
function arrayAppendObjectsToIndex(arr: T[], addObjs: readonly T[], index: number): T[]
```

Inserts a group of elements at the given index.

<!-- source: core/platform/uMacro.ts -->

## arrayRemoveArray

```ts
function arrayRemoveArray(arr: T[], minusArr: readonly T[]): void
```

Removes all items matching minusArr from an array.

<!-- source: core/platform/uMacro.ts -->

## arrayRemoveObject

```ts
function arrayRemoveObject(arr: T[], delObj: T): void
```

Removes the first matching item from an array.

<!-- source: core/platform/uMacro.ts -->

## arrayVerifyType

```ts
function arrayVerifyType(arr: readonly unknown[] | null | undefined, type: Function): boolean
```

Checks whether all elements of an array have the given type.

<!-- source: core/platform/uMacro.ts -->

## ATTRIBUTE_NAME_COLOR

```ts
const ATTRIBUTE_NAME_COLOR: "a_color"
```

Vertex attribute variable names.

<!-- source: core/platform/uMacro.ts -->

## ATTRIBUTE_NAME_MVMAT

```ts
const ATTRIBUTE_NAME_MVMAT: "a_mvMatrix"
```

Vertex attribute variable names.

<!-- source: core/platform/uMacro.ts -->

## ATTRIBUTE_NAME_POSITION

```ts
const ATTRIBUTE_NAME_POSITION: "a_position"
```

Vertex attribute variable names.

<!-- source: core/platform/uMacro.ts -->

## ATTRIBUTE_NAME_TEX_COORD

```ts
const ATTRIBUTE_NAME_TEX_COORD: "a_texCoord"
```

Vertex attribute variable names.

<!-- source: core/platform/uMacro.ts -->

## BATCH_VERTEX_COUNT

```ts
const BATCH_VERTEX_COUNT: 2000
```

Maximum vertices per batch draw.

<!-- source: core/platform/uMacro.ts -->

## BLEND_DST

```ts
const BLEND_DST: 771
```

Default blend destination factor.

<!-- source: core/platform/uMacro.ts -->

## BLEND_SRC

```ts
let BLEND_SRC: number
```

Default blend source factor; switches to ONE when WebGL premultiplied-alpha optimization is enabled.

<!-- source: core/platform/uMacro.ts -->

## checkGLErrorDebug

```ts
function checkGLErrorDebug(): void
```

Checks WebGL errors and logs them to the console.

<!-- source: core/platform/uMacro.ts -->

## CLAMP_TO_EDGE

```ts
const CLAMP_TO_EDGE: 33071
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## CONCURRENCY_HTTP_REQUEST_COUNT

```ts
let CONCURRENCY_HTTP_REQUEST_COUNT: number
```

Concurrent HTTP request limit; raised on mobile once sys is ready.

<!-- source: core/platform/uMacro.ts -->

## contentScaleFactor

```ts
function contentScaleFactor(): number
```

Gets the current content scale factor.

<!-- source: core/platform/uMacro.ts -->

## copyArray

```ts
function copyArray(arr: readonly T[]): T[]
```

Copies array elements into a new array.

<!-- source: core/platform/uMacro.ts -->

## CURRENT_ITEM

```ts
const CURRENT_ITEM: 3233828865
```

Default size and label of a menu item.

<!-- source: core/platform/uMacro.ts -->

## DEG

```ts
const DEG: number
```

Radians-to-degrees conversion factor.

<!-- source: core/platform/uMacro.ts -->

## degreesToRadians

```ts
function degreesToRadians(angle: number): number
```

Converts degrees to radians.

<!-- source: core/platform/uMacro.ts -->

## DISABLE_TAG

```ts
const DISABLE_TAG: 8803
```

Default size and label of a menu item.

<!-- source: core/platform/uMacro.ts -->

## disableDefaultGLStates

```ts
function disableDefaultGLStates(): void
```

Disables default GL states (handled by the renderer on web).

<!-- source: core/platform/uMacro.ts -->

## DST_ALPHA

```ts
const DST_ALPHA: 772
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## DST_COLOR

```ts
const DST_COLOR: 774
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## enableDefaultGLStates

```ts
function enableDefaultGLStates(): void
```

Enables default GL states (handled by the renderer on web).

<!-- source: core/platform/uMacro.ts -->

## FLT_EPSILON

```ts
const FLT_EPSILON: 1.192092896e-7
```

Single-precision floating-point epsilon.

<!-- source: core/platform/uMacro.ts -->

## FLT_MAX

```ts
const FLT_MAX: number
```

Maximum single-precision floating-point value.

<!-- source: core/platform/uMacro.ts -->

## FLT_MIN

```ts
const FLT_MIN: number
```

Smallest positive single-precision floating-point value.

<!-- source: core/platform/uMacro.ts -->

## GL_ALL

```ts
const GL_ALL: 0
```

GL state set.

<!-- source: core/platform/uMacro.ts -->

## incrementGLDraws

```ts
function incrementGLDraws(addNumber: number): void
```

Increments the draw-call count.

<!-- source: core/platform/uMacro.ts -->

## INVALID_INDEX

```ts
const INVALID_INDEX: -1
```

Invalid index.

<!-- source: core/platform/uMacro.ts -->

## ITEM_SIZE

```ts
const ITEM_SIZE: 32
```

Default size and label of a menu item.

<!-- source: core/platform/uMacro.ts -->

## lerp

```ts
function lerp(a: number, b: number, r: number): number
```

Linear interpolation.

<!-- source: core/platform/uMacro.ts -->

## LINEAR

```ts
const LINEAR: 9729
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## MIRRORED_REPEAT

```ts
const MIRRORED_REPEAT: 33648
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## nodeDrawSetup

```ts
function nodeDrawSetup(node: DrawNodeLike): void
```

Sets up a node's shader and matrix state.

<!-- source: core/platform/uMacro.ts -->

## NORMAL_TAG

```ts
const NORMAL_TAG: 8801
```

Default size and label of a menu item.

<!-- source: core/platform/uMacro.ts -->

## ONE

```ts
const ONE: 1
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## ONE_MINUS_CONSTANT_ALPHA

```ts
const ONE_MINUS_CONSTANT_ALPHA: 32772
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## ONE_MINUS_CONSTANT_COLOR

```ts
const ONE_MINUS_CONSTANT_COLOR: 32770
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## ONE_MINUS_DST_ALPHA

```ts
const ONE_MINUS_DST_ALPHA: 773
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## ONE_MINUS_DST_COLOR

```ts
const ONE_MINUS_DST_COLOR: 775
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## ONE_MINUS_SRC_ALPHA

```ts
const ONE_MINUS_SRC_ALPHA: 771
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## ONE_MINUS_SRC_COLOR

```ts
const ONE_MINUS_SRC_COLOR: 769
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## ORIENTATION_AUTO

```ts
const ORIENTATION_AUTO: 3
```

Device orientation.

<!-- source: core/platform/uMacro.ts -->

## ORIENTATION_LANDSCAPE

```ts
const ORIENTATION_LANDSCAPE: 2
```

Device orientation.

<!-- source: core/platform/uMacro.ts -->

## ORIENTATION_PORTRAIT

```ts
const ORIENTATION_PORTRAIT: 1
```

Device orientation.

<!-- source: core/platform/uMacro.ts -->

## PI

```ts
const PI: number
```

Pi.

<!-- source: core/platform/uMacro.ts -->

## pointPixelsToPoints

```ts
function pointPixelsToPoints(pixels: Point): Point
```

Converts a point from physical to logical pixels.

<!-- source: core/platform/uMacro.ts -->

## pointPointsToPixels

```ts
function pointPointsToPixels(points: Point): Point
```

Converts a point from logical to physical pixels.

<!-- source: core/platform/uMacro.ts -->

## RAD

```ts
const RAD: number
```

Degrees-to-radians conversion factor.

<!-- source: core/platform/uMacro.ts -->

## radiansToDegrees

```ts
function radiansToDegrees(angle: number): number
```

Converts radians to degrees.

<!-- source: core/platform/uMacro.ts -->

## radiansToDegress

```ts
function radiansToDegress(angle: number): number
```

Converts radians to degrees (legacy spelling, deprecated).

<!-- source: core/platform/uMacro.ts -->

## rand

```ts
function rand(): number
```

Returns a random number between 0 and 0xffffff.

<!-- source: core/platform/uMacro.ts -->

## random0To1

```ts
const random0To1: () => number
```

Returns a random number between 0 and 1.

<!-- source: core/platform/uMacro.ts -->

## randomMinus1To1

```ts
function randomMinus1To1(): number
```

Returns a random number between -1 and 1.

<!-- source: core/platform/uMacro.ts -->

## rectPixelsToPoints

```ts
function rectPixelsToPoints(pixel: Rect): Rect
```

Converts a rectangle from physical to logical pixels.

<!-- source: core/platform/uMacro.ts -->

## rectPointsToPixels

```ts
function rectPointsToPixels(point: Rect): Rect
```

Converts a rectangle from logical to physical pixels.

<!-- source: core/platform/uMacro.ts -->

## REPEAT

```ts
const REPEAT: 10497
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## REPEAT_FOREVER

```ts
const REPEAT_FOREVER: number
```

Infinite repeat action marker.

<!-- source: core/platform/uMacro.ts -->

## SELECTED_TAG

```ts
const SELECTED_TAG: 8802
```

Default size and label of a menu item.

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_COLOR

```ts
const SHADER_POSITION_COLOR: "ShaderPositionColor"
```

Shader name.

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_LENGTHTEXTURECOLOR

```ts
const SHADER_POSITION_LENGTHTEXTURECOLOR: "ShaderPositionLengthTextureColor"
```

Shader name.

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_TEXTURE

```ts
const SHADER_POSITION_TEXTURE: "ShaderPositionTexture"
```

Shader name.

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_TEXTURE_UCOLOR

```ts
const SHADER_POSITION_TEXTURE_UCOLOR: "ShaderPositionTextureUColor"
```

Shader name.

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_TEXTUREA8COLOR

```ts
const SHADER_POSITION_TEXTUREA8COLOR: "ShaderPositionTextureA8Color"
```

Shader name.

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_TEXTURECOLOR

```ts
const SHADER_POSITION_TEXTURECOLOR: "ShaderPositionTextureColor"
```

Shader name.

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_TEXTURECOLORALPHATEST

```ts
const SHADER_POSITION_TEXTURECOLORALPHATEST: "ShaderPositionTextureColorAlphaTest"
```

Shader name.

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_UCOLOR

```ts
const SHADER_POSITION_UCOLOR: "ShaderPositionUColor"
```

Shader name.

<!-- source: core/platform/uMacro.ts -->

## SHADER_SPRITE_POSITION_COLOR

```ts
const SHADER_SPRITE_POSITION_COLOR: "ShaderSpritePositionColor"
```

Shader name.

<!-- source: core/platform/uMacro.ts -->

## SHADER_SPRITE_POSITION_TEXTURECOLOR

```ts
const SHADER_SPRITE_POSITION_TEXTURECOLOR: "ShaderSpritePositionTextureColor"
```

Shader name.

<!-- source: core/platform/uMacro.ts -->

## SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY

```ts
const SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY: "ShaderSpritePositionTextureColorGray"
```

Shader name.

<!-- source: core/platform/uMacro.ts -->

## SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST

```ts
const SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST: "ShaderSpritePositionTextureColorAlphaTest"
```

Shader name.

<!-- source: core/platform/uMacro.ts -->

## sizePixelsToPoints

```ts
function sizePixelsToPoints(sizeInPixels: Size): Size
```

Converts a size from physical to logical pixels.

<!-- source: core/platform/uMacro.ts -->

## sizePointsToPixels

```ts
function sizePointsToPixels(sizeInPoints: Size): Size
```

Converts a size from logical to physical pixels.

<!-- source: core/platform/uMacro.ts -->

## SRC_ALPHA

```ts
const SRC_ALPHA: 770
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## SRC_ALPHA_SATURATE

```ts
const SRC_ALPHA_SATURATE: 776
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## SRC_COLOR

```ts
const SRC_COLOR: 768
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## swap

```ts
function swap(x: string, y: string, ref: Record<string, unknown>): void
```

Swaps two values on an object by property name (legacy API).

<!-- source: core/platform/uMacro.ts -->

## UINT_MAX

```ts
const UINT_MAX: 4294967295
```

Maximum unsigned integer value.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_ALPHA_TEST_VALUE_S

```ts
const UNIFORM_ALPHA_TEST_VALUE_S: "CC_alpha_value"
```

Uniform variable names.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_COSTIME

```ts
const UNIFORM_COSTIME: 5
```

Uniform indices.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_COSTIME_S

```ts
const UNIFORM_COSTIME_S: "CC_CosTime"
```

Uniform variable names.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_MAX

```ts
const UNIFORM_MAX: 8
```

Uniform indices.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_MVMATRIX

```ts
const UNIFORM_MVMATRIX: 1
```

Uniform indices.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_MVMATRIX_S

```ts
const UNIFORM_MVMATRIX_S: "CC_MVMatrix"
```

Uniform variable names.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_MVPMATRIX

```ts
const UNIFORM_MVPMATRIX: 2
```

Uniform indices.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_MVPMATRIX_S

```ts
const UNIFORM_MVPMATRIX_S: "CC_MVPMatrix"
```

Uniform variable names.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_PMATRIX

```ts
const UNIFORM_PMATRIX: 0
```

Uniform indices.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_PMATRIX_S

```ts
const UNIFORM_PMATRIX_S: "CC_PMatrix"
```

Uniform variable names.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_RANDOM01

```ts
const UNIFORM_RANDOM01: 6
```

Uniform indices.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_RANDOM01_S

```ts
const UNIFORM_RANDOM01_S: "CC_Random01"
```

Uniform variable names.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_SAMPLER

```ts
const UNIFORM_SAMPLER: 7
```

Uniform indices.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_SAMPLER_S

```ts
const UNIFORM_SAMPLER_S: "CC_Texture0"
```

Uniform variable names.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_SINTIME

```ts
const UNIFORM_SINTIME: 4
```

Uniform indices.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_SINTIME_S

```ts
const UNIFORM_SINTIME_S: "CC_SinTime"
```

Uniform variable names.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_TIME

```ts
const UNIFORM_TIME: 3
```

Uniform indices.

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_TIME_S

```ts
const UNIFORM_TIME_S: "CC_Time"
```

Uniform variable names.

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_COLOR

```ts
const VERTEX_ATTRIB_COLOR: 1
```

Vertex attribute indices.

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_FLAG_COLOR

```ts
const VERTEX_ATTRIB_FLAG_COLOR: number
```

Vertex attribute flags.

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_FLAG_NONE

```ts
const VERTEX_ATTRIB_FLAG_NONE: 0
```

Vertex attribute flags.

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_FLAG_POS_COLOR_TEX

```ts
const VERTEX_ATTRIB_FLAG_POS_COLOR_TEX: number
```

Vertex attribute flags.

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_FLAG_POSITION

```ts
const VERTEX_ATTRIB_FLAG_POSITION: number
```

Vertex attribute flags.

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_FLAG_TEX_COORDS

```ts
const VERTEX_ATTRIB_FLAG_TEX_COORDS: number
```

Vertex attribute flags.

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_MAX

```ts
const VERTEX_ATTRIB_MAX: 7
```

Vertex attribute indices.

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_POSITION

```ts
const VERTEX_ATTRIB_POSITION: 0
```

Vertex attribute indices.

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_TEX_COORDS

```ts
const VERTEX_ATTRIB_TEX_COORDS: 2
```

Vertex attribute indices.

<!-- source: core/platform/uMacro.ts -->

## ZERO

```ts
const ZERO: 0
```

GL blending and texture constants.

<!-- source: core/platform/uMacro.ts -->

## ZOOM_ACTION_TAG

```ts
const ZOOM_ACTION_TAG: 3233828866
```

Default size and label of a menu item.

<!-- source: core/platform/uMacro.ts -->
