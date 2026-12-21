# 几何 API

> 本页由源码 TSDoc 注释自动生成，请勿手工编辑。

## 符号

## p

```ts
function p(x?: Point | number, y?: number): Point
```

创建点；支持无参、复制点对象或传入 x/y。

| 参数 | 说明 |
| --- | --- |
| `value` | x - 可选的 x 坐标或待复制的点 |
| `value` | y - y 坐标 |

返回：点对象

<!-- source: core/cocoa/uGeometry.ts -->

## Point

```ts
class Point
```

Point constructor; prefer p() to create instances.

<!-- source: core/cocoa/uGeometry.ts -->

## pointEqualToPoint

```ts
function pointEqualToPoint(point1: Point, point2: Point): boolean
```

判断两点是否相等。

<!-- source: core/cocoa/uGeometry.ts -->

## rect

```ts
function rect(x?: Rect | number, y?: number, w?: number, h?: number): Rect
```

创建矩形；支持无参、复制矩形对象或传入 x/y/width/height。

| 参数 | 说明 |
| --- | --- |
| `value` | x - 可选的 x 坐标或待复制的矩形 |
| `value` | y - y 坐标 |
| `value` | w - 宽度 |
| `value` | h - 高度 |

返回：矩形对象

<!-- source: core/cocoa/uGeometry.ts -->

## Rect

```ts
class Rect
```

Rect constructor; prefer rect() to create instances.

<!-- source: core/cocoa/uGeometry.ts -->

## rectContainsPoint

```ts
function rectContainsPoint(value: Rect, point: Point): boolean
```

判断矩形是否包含某点。

<!-- source: core/cocoa/uGeometry.ts -->

## rectContainsRect

```ts
function rectContainsRect(rect1: Rect, rect2: Rect): boolean
```

判断 rect1 是否包含 rect2。

<!-- source: core/cocoa/uGeometry.ts -->

## rectEqualToRect

```ts
function rectEqualToRect(rect1: Rect, rect2: Rect): boolean
```

判断两个矩形是否相等。

<!-- source: core/cocoa/uGeometry.ts -->

## rectGetMaxX

```ts
function rectGetMaxX(value: Rect): number
```

返回矩形最右侧 x 值。

<!-- source: core/cocoa/uGeometry.ts -->

## rectGetMaxY

```ts
function rectGetMaxY(value: Rect): number
```

返回矩形最上侧 y 值。

<!-- source: core/cocoa/uGeometry.ts -->

## rectGetMidX

```ts
function rectGetMidX(value: Rect): number
```

返回矩形中点 x 值。

<!-- source: core/cocoa/uGeometry.ts -->

## rectGetMidY

```ts
function rectGetMidY(value: Rect): number
```

返回矩形中点 y 值。

<!-- source: core/cocoa/uGeometry.ts -->

## rectGetMinX

```ts
function rectGetMinX(value: Rect): number
```

返回矩形最左侧 x 值。

<!-- source: core/cocoa/uGeometry.ts -->

## rectGetMinY

```ts
function rectGetMinY(value: Rect): number
```

返回矩形最下侧 y 值。

<!-- source: core/cocoa/uGeometry.ts -->

## rectIntersection

```ts
function rectIntersection(rectA: Rect, rectB: Rect): Rect
```

返回两个矩形的重叠部分。

| 参数 | 说明 |
| --- | --- |
| `value` | rectA - 第一个矩形 |
| `value` | rectB - 第二个矩形 |

返回：重叠部分

<!-- source: core/cocoa/uGeometry.ts -->

## rectIntersectsRect

```ts
function rectIntersectsRect(ra: Rect, rb: Rect): boolean
```

判断两个矩形是否相交。

<!-- source: core/cocoa/uGeometry.ts -->

## rectOverlapsRect

```ts
function rectOverlapsRect(rectA: Rect, rectB: Rect): boolean
```

判断两个矩形是否重叠。

<!-- source: core/cocoa/uGeometry.ts -->

## rectUnion

```ts
function rectUnion(rectA: Rect, rectB: Rect): Rect
```

返回包含两个源矩形的最小矩形。

| 参数 | 说明 |
| --- | --- |
| `value` | rectA - 第一个矩形 |
| `value` | rectB - 第二个矩形 |

返回：包含两者的最小矩形

<!-- source: core/cocoa/uGeometry.ts -->

## size

```ts
function size(w?: Size | number, h?: number): Size
```

创建尺寸；支持无参、复制尺寸对象或传入 width/height。

| 参数 | 说明 |
| --- | --- |
| `value` | w - 可选的宽度或待复制的尺寸 |
| `value` | h - 高度 |

返回：尺寸对象

<!-- source: core/cocoa/uGeometry.ts -->

## Size

```ts
class Size
```

Size constructor; prefer size() to create instances.

<!-- source: core/cocoa/uGeometry.ts -->

## sizeEqualToSize

```ts
function sizeEqualToSize(size1: Size, size2: Size): boolean
```

判断两个尺寸是否相等。

<!-- source: core/cocoa/uGeometry.ts -->
