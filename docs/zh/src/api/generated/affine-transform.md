# 仿射变换 API

> 本页由源码 TSDoc 注释自动生成，请勿手工编辑。

## 符号

## AffineTransform

```ts
class AffineTransform
```

仿射变换矩阵：[a c tx; b d ty; 0 0 1]。

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformConcat

```ts
function affineTransformConcat(t1: AffineTransform, t2: AffineTransform): AffineTransform
```

连接两个变换矩阵：t' = t1 * t2。

| 参数 | 说明 |
| --- | --- |
| `value` | t1 - 第一个变换 |
| `value` | t2 - 第二个变换 |

返回：连接后的变换

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformConcatIn

```ts
function affineTransformConcatIn(t1: AffineTransform, t2: AffineTransform): AffineTransform
```

连接两个变换矩阵并原地写回 t1。

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformEqualToTransform

```ts
function affineTransformEqualToTransform(t1: AffineTransform, t2: AffineTransform): boolean
```

判断两个仿射变换是否相等。

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformIdentity

```ts
function affineTransformIdentity(): AffineTransform
```

创建单位变换矩阵（legacy 别名，已废弃）。

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformInvert

```ts
function affineTransformInvert(t: AffineTransform): AffineTransform
```

求仿射变换的逆变换。

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformInvertOut

```ts
function affineTransformInvertOut(t: AffineTransform, out: AffineTransform): void
```

求仿射变换的逆变换并写入 out。

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformMake

```ts
function affineTransformMake(a: number, b: number, c: number, d: number, tx: number, ty: number): AffineTransform
```

由六个分量创建仿射变换。

| 参数 | 说明 |
| --- | --- |
| `value` | a - a 分量 |
| `value` | b - b 分量 |
| `value` | c - c 分量 |
| `value` | d - d 分量 |
| `value` | tx - x 平移 |
| `value` | ty - y 平移 |

返回：仿射变换

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformMakeIdentity

```ts
function affineTransformMakeIdentity(): AffineTransform
```

创建单位变换矩阵。

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformRotate

```ts
function affineTransformRotate(aTransform: AffineTransform, anAngle: number): AffineTransform
```

在基变换上叠加旋转。

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformScale

```ts
function affineTransformScale(t: AffineTransform, sx: number, sy: number): AffineTransform
```

在基变换上叠加缩放。

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformTranslate

```ts
function affineTransformTranslate(t: AffineTransform, tx: number, ty: number): AffineTransform
```

在基变换上叠加平移。

<!-- source: core/cocoa/uAffineTransform.ts -->

## pointApplyAffineTransform

```ts
function pointApplyAffineTransform(point: Point | number, transOrY: AffineTransform | number, t?: AffineTransform): Point
```

对点应用仿射变换；支持 (point, t) 或 (x, y, t) 两种调用形式。

| 参数 | 说明 |
| --- | --- |
| `value` | point - 点或 x 坐标 |
| `value` | transOrY - 变换或 y 坐标 |
| `value` | t - (x, y, t) 形式中的变换 |

返回：变换后的点

<!-- source: core/cocoa/uAffineTransform.ts -->

## rectApplyAffineTransform

```ts
function rectApplyAffineTransform(value: Rect, anAffineTransform: AffineTransform): Rect
```

对矩形应用仿射变换，返回包围结果的最小矩形。

<!-- source: core/cocoa/uAffineTransform.ts -->

## sizeApplyAffineTransform

```ts
function sizeApplyAffineTransform(size: Size, t: AffineTransform): Size
```

对尺寸应用仿射变换。

<!-- source: core/cocoa/uAffineTransform.ts -->
