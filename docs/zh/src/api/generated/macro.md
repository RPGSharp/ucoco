# 宏与工具 API

> 本页由源码 TSDoc 注释自动生成，请勿手工编辑。

## 符号

## arrayAppendObjectsToIndex

```ts
function arrayAppendObjectsToIndex(arr: T[], addObjs: readonly T[], index: number): T[]
```

在指定索引处插入一组元素。

<!-- source: core/platform/uMacro.ts -->

## arrayRemoveArray

```ts
function arrayRemoveArray(arr: T[], minusArr: readonly T[]): void
```

删除数组中与 minusArr 匹配的所有项。

<!-- source: core/platform/uMacro.ts -->

## arrayRemoveObject

```ts
function arrayRemoveObject(arr: T[], delObj: T): void
```

删除数组中第一个匹配项。

<!-- source: core/platform/uMacro.ts -->

## arrayVerifyType

```ts
function arrayVerifyType(arr: readonly unknown[] | null | undefined, type: Function): boolean
```

校验数组中所有元素是否为指定类型。

<!-- source: core/platform/uMacro.ts -->

## ATTRIBUTE_NAME_COLOR

```ts
const ATTRIBUTE_NAME_COLOR: "a_color"
```

顶点属性变量名。

<!-- source: core/platform/uMacro.ts -->

## ATTRIBUTE_NAME_MVMAT

```ts
const ATTRIBUTE_NAME_MVMAT: "a_mvMatrix"
```

顶点属性变量名。

<!-- source: core/platform/uMacro.ts -->

## ATTRIBUTE_NAME_POSITION

```ts
const ATTRIBUTE_NAME_POSITION: "a_position"
```

顶点属性变量名。

<!-- source: core/platform/uMacro.ts -->

## ATTRIBUTE_NAME_TEX_COORD

```ts
const ATTRIBUTE_NAME_TEX_COORD: "a_texCoord"
```

顶点属性变量名。

<!-- source: core/platform/uMacro.ts -->

## BATCH_VERTEX_COUNT

```ts
const BATCH_VERTEX_COUNT: 2000
```

单次批绘制最大顶点数。

<!-- source: core/platform/uMacro.ts -->

## BLEND_DST

```ts
const BLEND_DST: 771
```

默认混合目标因子。

<!-- source: core/platform/uMacro.ts -->

## BLEND_SRC

```ts
let BLEND_SRC: number
```

默认混合源因子；WebGL 且开启预乘 alpha 优化时切换为 ONE。

<!-- source: core/platform/uMacro.ts -->

## checkGLErrorDebug

```ts
function checkGLErrorDebug(): void
```

检查 WebGL 错误并输出到console。

<!-- source: core/platform/uMacro.ts -->

## CLAMP_TO_EDGE

```ts
const CLAMP_TO_EDGE: 33071
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## CONCURRENCY_HTTP_REQUEST_COUNT

```ts
let CONCURRENCY_HTTP_REQUEST_COUNT: number
```

并发 HTTP 请求上限；移动端在 sys 就绪后提高。

<!-- source: core/platform/uMacro.ts -->

## contentScaleFactor

```ts
function contentScaleFactor(): number
```

获取当前内容缩放系数。

<!-- source: core/platform/uMacro.ts -->

## copyArray

```ts
function copyArray(arr: readonly T[]): T[]
```

复制数组元素到新数组。

<!-- source: core/platform/uMacro.ts -->

## CURRENT_ITEM

```ts
const CURRENT_ITEM: 3233828865
```

菜单项默认尺寸与标签。

<!-- source: core/platform/uMacro.ts -->

## DEG

```ts
const DEG: number
```

弧度转角度系数。

<!-- source: core/platform/uMacro.ts -->

## degreesToRadians

```ts
function degreesToRadians(angle: number): number
```

角度转弧度。

<!-- source: core/platform/uMacro.ts -->

## DISABLE_TAG

```ts
const DISABLE_TAG: 8803
```

菜单项默认尺寸与标签。

<!-- source: core/platform/uMacro.ts -->

## disableDefaultGLStates

```ts
function disableDefaultGLStates(): void
```

禁用默认 GL 状态（Web 目标由渲染器接管）。

<!-- source: core/platform/uMacro.ts -->

## DST_ALPHA

```ts
const DST_ALPHA: 772
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## DST_COLOR

```ts
const DST_COLOR: 774
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## enableDefaultGLStates

```ts
function enableDefaultGLStates(): void
```

启用默认 GL 状态（Web 目标由渲染器接管）。

<!-- source: core/platform/uMacro.ts -->

## FLT_EPSILON

```ts
const FLT_EPSILON: 1.192092896e-7
```

单精度浮点 epsilon。

<!-- source: core/platform/uMacro.ts -->

## FLT_MAX

```ts
const FLT_MAX: number
```

单精度浮点最大值。

<!-- source: core/platform/uMacro.ts -->

## FLT_MIN

```ts
const FLT_MIN: number
```

单精度浮点最小正值。

<!-- source: core/platform/uMacro.ts -->

## GL_ALL

```ts
const GL_ALL: 0
```

GL 状态集合。

<!-- source: core/platform/uMacro.ts -->

## incrementGLDraws

```ts
function incrementGLDraws(addNumber: number): void
```

增加绘制调用计数。

<!-- source: core/platform/uMacro.ts -->

## INVALID_INDEX

```ts
const INVALID_INDEX: -1
```

无效索引。

<!-- source: core/platform/uMacro.ts -->

## ITEM_SIZE

```ts
const ITEM_SIZE: 32
```

菜单项默认尺寸与标签。

<!-- source: core/platform/uMacro.ts -->

## lerp

```ts
function lerp(a: number, b: number, r: number): number
```

线性插值。

<!-- source: core/platform/uMacro.ts -->

## LINEAR

```ts
const LINEAR: 9729
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## MIRRORED_REPEAT

```ts
const MIRRORED_REPEAT: 33648
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## nodeDrawSetup

```ts
function nodeDrawSetup(node: DrawNodeLike): void
```

设置节点的着色器与矩阵状态。

<!-- source: core/platform/uMacro.ts -->

## NORMAL_TAG

```ts
const NORMAL_TAG: 8801
```

菜单项默认尺寸与标签。

<!-- source: core/platform/uMacro.ts -->

## ONE

```ts
const ONE: 1
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## ONE_MINUS_CONSTANT_ALPHA

```ts
const ONE_MINUS_CONSTANT_ALPHA: 32772
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## ONE_MINUS_CONSTANT_COLOR

```ts
const ONE_MINUS_CONSTANT_COLOR: 32770
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## ONE_MINUS_DST_ALPHA

```ts
const ONE_MINUS_DST_ALPHA: 773
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## ONE_MINUS_DST_COLOR

```ts
const ONE_MINUS_DST_COLOR: 775
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## ONE_MINUS_SRC_ALPHA

```ts
const ONE_MINUS_SRC_ALPHA: 771
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## ONE_MINUS_SRC_COLOR

```ts
const ONE_MINUS_SRC_COLOR: 769
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## ORIENTATION_AUTO

```ts
const ORIENTATION_AUTO: 3
```

设备方向。

<!-- source: core/platform/uMacro.ts -->

## ORIENTATION_LANDSCAPE

```ts
const ORIENTATION_LANDSCAPE: 2
```

设备方向。

<!-- source: core/platform/uMacro.ts -->

## ORIENTATION_PORTRAIT

```ts
const ORIENTATION_PORTRAIT: 1
```

设备方向。

<!-- source: core/platform/uMacro.ts -->

## PI

```ts
const PI: number
```

圆周率。

<!-- source: core/platform/uMacro.ts -->

## pointPixelsToPoints

```ts
function pointPixelsToPoints(pixels: Point): Point
```

点坐标从物理像素转换为逻辑像素。

<!-- source: core/platform/uMacro.ts -->

## pointPointsToPixels

```ts
function pointPointsToPixels(points: Point): Point
```

点坐标从逻辑像素转换为物理像素。

<!-- source: core/platform/uMacro.ts -->

## RAD

```ts
const RAD: number
```

角度转弧度系数。

<!-- source: core/platform/uMacro.ts -->

## radiansToDegrees

```ts
function radiansToDegrees(angle: number): number
```

弧度转角度。

<!-- source: core/platform/uMacro.ts -->

## radiansToDegress

```ts
function radiansToDegress(angle: number): number
```

弧度转角度（legacy 拼写，已废弃）。

<!-- source: core/platform/uMacro.ts -->

## rand

```ts
function rand(): number
```

返回 0 到 0xffffff 之间的随机数。

<!-- source: core/platform/uMacro.ts -->

## random0To1

```ts
const random0To1: () => number
```

返回 0 到 1 之间的随机数。

<!-- source: core/platform/uMacro.ts -->

## randomMinus1To1

```ts
function randomMinus1To1(): number
```

返回 -1 到 1 之间的随机数。

<!-- source: core/platform/uMacro.ts -->

## rectPixelsToPoints

```ts
function rectPixelsToPoints(pixel: Rect): Rect
```

矩形从物理像素转换为逻辑像素。

<!-- source: core/platform/uMacro.ts -->

## rectPointsToPixels

```ts
function rectPointsToPixels(point: Rect): Rect
```

矩形从逻辑像素转换为物理像素。

<!-- source: core/platform/uMacro.ts -->

## REPEAT

```ts
const REPEAT: 10497
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## REPEAT_FOREVER

```ts
const REPEAT_FOREVER: number
```

无限重复动作标记。

<!-- source: core/platform/uMacro.ts -->

## SELECTED_TAG

```ts
const SELECTED_TAG: 8802
```

菜单项默认尺寸与标签。

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_COLOR

```ts
const SHADER_POSITION_COLOR: "ShaderPositionColor"
```

着色器名称。

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_LENGTHTEXTURECOLOR

```ts
const SHADER_POSITION_LENGTHTEXTURECOLOR: "ShaderPositionLengthTextureColor"
```

着色器名称。

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_TEXTURE

```ts
const SHADER_POSITION_TEXTURE: "ShaderPositionTexture"
```

着色器名称。

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_TEXTURE_UCOLOR

```ts
const SHADER_POSITION_TEXTURE_UCOLOR: "ShaderPositionTextureUColor"
```

着色器名称。

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_TEXTUREA8COLOR

```ts
const SHADER_POSITION_TEXTUREA8COLOR: "ShaderPositionTextureA8Color"
```

着色器名称。

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_TEXTURECOLOR

```ts
const SHADER_POSITION_TEXTURECOLOR: "ShaderPositionTextureColor"
```

着色器名称。

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_TEXTURECOLORALPHATEST

```ts
const SHADER_POSITION_TEXTURECOLORALPHATEST: "ShaderPositionTextureColorAlphaTest"
```

着色器名称。

<!-- source: core/platform/uMacro.ts -->

## SHADER_POSITION_UCOLOR

```ts
const SHADER_POSITION_UCOLOR: "ShaderPositionUColor"
```

着色器名称。

<!-- source: core/platform/uMacro.ts -->

## SHADER_SPRITE_POSITION_COLOR

```ts
const SHADER_SPRITE_POSITION_COLOR: "ShaderSpritePositionColor"
```

着色器名称。

<!-- source: core/platform/uMacro.ts -->

## SHADER_SPRITE_POSITION_TEXTURECOLOR

```ts
const SHADER_SPRITE_POSITION_TEXTURECOLOR: "ShaderSpritePositionTextureColor"
```

着色器名称。

<!-- source: core/platform/uMacro.ts -->

## SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY

```ts
const SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY: "ShaderSpritePositionTextureColorGray"
```

着色器名称。

<!-- source: core/platform/uMacro.ts -->

## SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST

```ts
const SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST: "ShaderSpritePositionTextureColorAlphaTest"
```

着色器名称。

<!-- source: core/platform/uMacro.ts -->

## sizePixelsToPoints

```ts
function sizePixelsToPoints(sizeInPixels: Size): Size
```

尺寸从物理像素转换为逻辑像素。

<!-- source: core/platform/uMacro.ts -->

## sizePointsToPixels

```ts
function sizePointsToPixels(sizeInPoints: Size): Size
```

尺寸从逻辑像素转换为物理像素。

<!-- source: core/platform/uMacro.ts -->

## SRC_ALPHA

```ts
const SRC_ALPHA: 770
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## SRC_ALPHA_SATURATE

```ts
const SRC_ALPHA_SATURATE: 776
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## SRC_COLOR

```ts
const SRC_COLOR: 768
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## swap

```ts
function swap(x: string, y: string, ref: Record<string, unknown>): void
```

按属性名交换对象上的两个值（legacy 接口）。

<!-- source: core/platform/uMacro.ts -->

## UINT_MAX

```ts
const UINT_MAX: 4294967295
```

无符号整型最大值。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_ALPHA_TEST_VALUE_S

```ts
const UNIFORM_ALPHA_TEST_VALUE_S: "CC_alpha_value"
```

Uniform 变量名。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_COSTIME

```ts
const UNIFORM_COSTIME: 5
```

Uniform 索引。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_COSTIME_S

```ts
const UNIFORM_COSTIME_S: "CC_CosTime"
```

Uniform 变量名。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_MAX

```ts
const UNIFORM_MAX: 8
```

Uniform 索引。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_MVMATRIX

```ts
const UNIFORM_MVMATRIX: 1
```

Uniform 索引。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_MVMATRIX_S

```ts
const UNIFORM_MVMATRIX_S: "CC_MVMatrix"
```

Uniform 变量名。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_MVPMATRIX

```ts
const UNIFORM_MVPMATRIX: 2
```

Uniform 索引。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_MVPMATRIX_S

```ts
const UNIFORM_MVPMATRIX_S: "CC_MVPMatrix"
```

Uniform 变量名。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_PMATRIX

```ts
const UNIFORM_PMATRIX: 0
```

Uniform 索引。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_PMATRIX_S

```ts
const UNIFORM_PMATRIX_S: "CC_PMatrix"
```

Uniform 变量名。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_RANDOM01

```ts
const UNIFORM_RANDOM01: 6
```

Uniform 索引。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_RANDOM01_S

```ts
const UNIFORM_RANDOM01_S: "CC_Random01"
```

Uniform 变量名。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_SAMPLER

```ts
const UNIFORM_SAMPLER: 7
```

Uniform 索引。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_SAMPLER_S

```ts
const UNIFORM_SAMPLER_S: "CC_Texture0"
```

Uniform 变量名。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_SINTIME

```ts
const UNIFORM_SINTIME: 4
```

Uniform 索引。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_SINTIME_S

```ts
const UNIFORM_SINTIME_S: "CC_SinTime"
```

Uniform 变量名。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_TIME

```ts
const UNIFORM_TIME: 3
```

Uniform 索引。

<!-- source: core/platform/uMacro.ts -->

## UNIFORM_TIME_S

```ts
const UNIFORM_TIME_S: "CC_Time"
```

Uniform 变量名。

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_COLOR

```ts
const VERTEX_ATTRIB_COLOR: 1
```

顶点属性索引。

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_FLAG_COLOR

```ts
const VERTEX_ATTRIB_FLAG_COLOR: number
```

顶点属性标志位。

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_FLAG_NONE

```ts
const VERTEX_ATTRIB_FLAG_NONE: 0
```

顶点属性标志位。

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_FLAG_POS_COLOR_TEX

```ts
const VERTEX_ATTRIB_FLAG_POS_COLOR_TEX: number
```

顶点属性标志位。

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_FLAG_POSITION

```ts
const VERTEX_ATTRIB_FLAG_POSITION: number
```

顶点属性标志位。

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_FLAG_TEX_COORDS

```ts
const VERTEX_ATTRIB_FLAG_TEX_COORDS: number
```

顶点属性标志位。

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_MAX

```ts
const VERTEX_ATTRIB_MAX: 7
```

顶点属性索引。

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_POSITION

```ts
const VERTEX_ATTRIB_POSITION: 0
```

顶点属性索引。

<!-- source: core/platform/uMacro.ts -->

## VERTEX_ATTRIB_TEX_COORDS

```ts
const VERTEX_ATTRIB_TEX_COORDS: 2
```

顶点属性索引。

<!-- source: core/platform/uMacro.ts -->

## ZERO

```ts
const ZERO: 0
```

GL 混合与纹理常量。

<!-- source: core/platform/uMacro.ts -->

## ZOOM_ACTION_TAG

```ts
const ZOOM_ACTION_TAG: 3233828866
```

菜单项默认尺寸与标签。

<!-- source: core/platform/uMacro.ts -->
