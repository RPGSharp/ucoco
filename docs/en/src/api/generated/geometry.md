# Geometry API

> Generated from TSDoc comments in the source. Do not edit by hand.

## Symbols

## p

```ts
function p(x?: Point | number, y?: number): Point
```

Creates a point; accepts no arguments, a point to copy, or x/y.

| Parameter | Description |
| --- | --- |
| `value` | Optional x coordinate or a point to copy |
| `value` | y coordinate |

Returns: A point object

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

Checks whether two points are equal.

<!-- source: core/cocoa/uGeometry.ts -->

## rect

```ts
function rect(x?: Rect | number, y?: number, w?: number, h?: number): Rect
```

Creates a rectangle; accepts no arguments, a rect to copy, or x/y/width/height.

| Parameter | Description |
| --- | --- |
| `value` | Optional x coordinate or a rect to copy |
| `value` | y coordinate |
| `value` | width |
| `value` | height |

Returns: A rectangle object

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

Checks whether a rectangle contains a point.

<!-- source: core/cocoa/uGeometry.ts -->

## rectContainsRect

```ts
function rectContainsRect(rect1: Rect, rect2: Rect): boolean
```

Checks whether rect1 fully contains rect2.

<!-- source: core/cocoa/uGeometry.ts -->

## rectEqualToRect

```ts
function rectEqualToRect(rect1: Rect, rect2: Rect): boolean
```

Checks whether two rectangles are equal.

<!-- source: core/cocoa/uGeometry.ts -->

## rectGetMaxX

```ts
function rectGetMaxX(value: Rect): number
```

Returns the rightmost x value of a rectangle.

<!-- source: core/cocoa/uGeometry.ts -->

## rectGetMaxY

```ts
function rectGetMaxY(value: Rect): number
```

Returns the topmost y value of a rectangle.

<!-- source: core/cocoa/uGeometry.ts -->

## rectGetMidX

```ts
function rectGetMidX(value: Rect): number
```

Returns the midpoint x value of a rectangle.

<!-- source: core/cocoa/uGeometry.ts -->

## rectGetMidY

```ts
function rectGetMidY(value: Rect): number
```

Returns the midpoint y value of a rectangle.

<!-- source: core/cocoa/uGeometry.ts -->

## rectGetMinX

```ts
function rectGetMinX(value: Rect): number
```

Returns the leftmost x value of a rectangle.

<!-- source: core/cocoa/uGeometry.ts -->

## rectGetMinY

```ts
function rectGetMinY(value: Rect): number
```

Returns the bottommost y value of a rectangle.

<!-- source: core/cocoa/uGeometry.ts -->

## rectIntersection

```ts
function rectIntersection(rectA: Rect, rectB: Rect): Rect
```

Returns the overlapping region of two rectangles.

| Parameter | Description |
| --- | --- |
| `value` | First rectangle |
| `value` | Second rectangle |

Returns: Overlapping region

<!-- source: core/cocoa/uGeometry.ts -->

## rectIntersectsRect

```ts
function rectIntersectsRect(ra: Rect, rb: Rect): boolean
```

Checks whether two rectangles intersect.

<!-- source: core/cocoa/uGeometry.ts -->

## rectOverlapsRect

```ts
function rectOverlapsRect(rectA: Rect, rectB: Rect): boolean
```

Checks whether two rectangles overlap.

<!-- source: core/cocoa/uGeometry.ts -->

## rectUnion

```ts
function rectUnion(rectA: Rect, rectB: Rect): Rect
```

Returns the smallest rectangle containing both source rectangles.

| Parameter | Description |
| --- | --- |
| `value` | First rectangle |
| `value` | Second rectangle |

Returns: Smallest rectangle containing both

<!-- source: core/cocoa/uGeometry.ts -->

## size

```ts
function size(w?: Size | number, h?: number): Size
```

Creates a size; accepts no arguments, a size to copy, or width/height.

| Parameter | Description |
| --- | --- |
| `value` | Optional width or a size to copy |
| `value` | height |

Returns: A size object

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

Checks whether two sizes are equal.

<!-- source: core/cocoa/uGeometry.ts -->
