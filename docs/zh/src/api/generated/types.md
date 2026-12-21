# 基础类型 API

> 本页由源码 TSDoc 注释自动生成，请勿手工编辑。

## 符号

## Acceleration

```ts
class Acceleration
```

加速度计读数。

<!-- source: core/platform/uTypes.ts -->

## BlendFunc

```ts
class BlendFunc
```

纹理混合函数。

<!-- source: core/platform/uTypes.ts -->

## blendFuncDisable

```ts
function blendFuncDisable(): BlendFunc
```

创建禁用混合的函数对象。

<!-- source: core/platform/uTypes.ts -->

## color

```ts
const color: ColorFactory
```

按多参数、对象、十六进制字符串或空参数创建颜色。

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

比较两个颜色是否相等（忽略 alpha）。

<!-- source: core/platform/uTypes.ts -->

## ColorFactory

```ts
interface ColorFactory
```

颜色工厂及其预置颜色。

<!-- source: core/platform/uTypes.ts -->

## ColorLike

```ts
interface ColorLike
```

颜色的通用形状。

<!-- source: core/platform/uTypes.ts -->

## colorToHex

```ts
function colorToHex(value: ColorLike): string
```

颜色转十六进制字符串。

<!-- source: core/platform/uTypes.ts -->

## DictionaryConstructor

```ts
interface DictionaryConstructor
```

字典构造器接口。

<!-- source: core/platform/uTypes.ts -->

## DictionaryInstance

```ts
interface DictionaryInstance
```

字典实例接口。

<!-- source: core/platform/uTypes.ts -->

## FontDefinition

```ts
class FontDefinition
```

文本定义，支持构造后按属性覆盖。

<!-- source: core/platform/uTypes.ts -->

## hexToColor

```ts
function hexToColor(hex: string): Color
```

十六进制字符串转颜色。

<!-- source: core/platform/uTypes.ts -->

## Quad2

```ts
class Quad2
```

由四个二维顶点组成的四边形。

<!-- source: core/platform/uTypes.ts -->

## Quad2Like

```ts
interface Quad2Like
```

二维四边形形状。

<!-- source: core/platform/uTypes.ts -->

## Quad3

```ts
class Quad3
```

由四个三维顶点组成的四边形。

<!-- source: core/platform/uTypes.ts -->

## Quad3Like

```ts
interface Quad3Like
```

三维四边形形状。

<!-- source: core/platform/uTypes.ts -->

## tex2

```ts
function tex2(u?: number, v?: number): Tex2F
```

创建纹理坐标。

<!-- source: core/platform/uTypes.ts -->

## Tex2F

```ts
class Tex2F
```

纹理坐标，底层为 Float32Array 视图。

<!-- source: core/platform/uTypes.ts -->

## Tex2Like

```ts
interface Tex2Like
```

纹理坐标形状。

<!-- source: core/platform/uTypes.ts -->

## TEXT_ALIGNMENT_CENTER

```ts
const TEXT_ALIGNMENT_CENTER: 1
```

水平文本对齐。

<!-- source: core/platform/uTypes.ts -->

## TEXT_ALIGNMENT_LEFT

```ts
const TEXT_ALIGNMENT_LEFT: 0
```

水平文本对齐。

<!-- source: core/platform/uTypes.ts -->

## TEXT_ALIGNMENT_RIGHT

```ts
const TEXT_ALIGNMENT_RIGHT: 2
```

水平文本对齐。

<!-- source: core/platform/uTypes.ts -->

## V2F_C4B_T2F

```ts
class V2F_C4B_T2F
```

二维顶点 + WebGL 颜色 + 纹理坐标。

<!-- source: core/platform/uTypes.ts -->

## V2F_C4B_T2F_Like

```ts
interface V2F_C4B_T2F_Like
```

二维带颜色与纹理坐标的顶点形状。

<!-- source: core/platform/uTypes.ts -->

## V2F_C4B_T2F_Triangle

```ts
class V2F_C4B_T2F_Triangle
```

由三个 V2F_C4B_T2F 组成的三角形。

<!-- source: core/platform/uTypes.ts -->

## V2F_C4B_T2F_TriangleLike

```ts
interface V2F_C4B_T2F_TriangleLike
```

二维三角形形状。

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F

```ts
class V3F_C4B_T2F
```

三维顶点 + WebGL 颜色 + 纹理坐标。

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F_Like

```ts
interface V3F_C4B_T2F_Like
```

带颜色与纹理坐标的顶点形状。

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F_Quad

```ts
class V3F_C4B_T2F_Quad
```

由四个 V3F_C4B_T2F 组成的四边形。

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F_QuadCopy

```ts
function V3F_C4B_T2F_QuadCopy(sourceQuad: V3F_C4B_T2F_QuadLike | null | undefined): V3F_C4B_T2F_QuadLike
```

将四边形复制为普通对象快照。

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F_QuadLike

```ts
interface V3F_C4B_T2F_QuadLike
```

带颜色与纹理坐标的四边形形状。

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F_QuadsCopy

```ts
function V3F_C4B_T2F_QuadsCopy(sourceQuads: readonly V3F_C4B_T2F_QuadLike[] | null | undefined): V3F_C4B_T2F_QuadLike[]
```

批量复制四边形快照。

<!-- source: core/platform/uTypes.ts -->

## V3F_C4B_T2F_QuadZero

```ts
function V3F_C4B_T2F_QuadZero(): V3F_C4B_T2F_Quad
```

创建全零四边形。

<!-- source: core/platform/uTypes.ts -->

## vertex2

```ts
function vertex2(x?: number, y?: number): Vertex2F
```

创建二维顶点。

<!-- source: core/platform/uTypes.ts -->

## Vertex2F

```ts
class Vertex2F
```

二维顶点，底层为 Float32Array 视图。

<!-- source: core/platform/uTypes.ts -->

## Vertex2Like

```ts
interface Vertex2Like
```

二维顶点形状。

<!-- source: core/platform/uTypes.ts -->

## vertex3

```ts
function vertex3(x?: number, y?: number, z?: number): Vertex3F
```

创建三维顶点。

<!-- source: core/platform/uTypes.ts -->

## Vertex3F

```ts
class Vertex3F
```

三维顶点，底层为 Float32Array 视图。

<!-- source: core/platform/uTypes.ts -->

## Vertex3Like

```ts
interface Vertex3Like
```

三维顶点形状。

<!-- source: core/platform/uTypes.ts -->

## VERTICAL_TEXT_ALIGNMENT_BOTTOM

```ts
const VERTICAL_TEXT_ALIGNMENT_BOTTOM: 2
```

垂直文本对齐。

<!-- source: core/platform/uTypes.ts -->

## VERTICAL_TEXT_ALIGNMENT_CENTER

```ts
const VERTICAL_TEXT_ALIGNMENT_CENTER: 1
```

垂直文本对齐。

<!-- source: core/platform/uTypes.ts -->

## VERTICAL_TEXT_ALIGNMENT_TOP

```ts
const VERTICAL_TEXT_ALIGNMENT_TOP: 0
```

垂直文本对齐。

<!-- source: core/platform/uTypes.ts -->

## WebGLColorConstructor

```ts
interface WebGLColorConstructor
```

WebGL 颜色构造器接口；在 WebGL 渲染器就绪后赋值。

<!-- source: core/platform/uTypes.ts -->
