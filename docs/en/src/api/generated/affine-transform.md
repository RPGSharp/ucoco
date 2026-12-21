# Affine Transform API

> Generated from TSDoc comments in the source. Do not edit by hand.

## Symbols

## AffineTransform

```ts
class AffineTransform
```

Affine transform matrix: [a c tx; b d ty; 0 0 1].

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformConcat

```ts
function affineTransformConcat(t1: AffineTransform, t2: AffineTransform): AffineTransform
```

Concatenates two transforms: t' = t1 * t2.

| Parameter | Description |
| --- | --- |
| `value` | First transform |
| `value` | Second transform |

Returns: Concatenated transform

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformConcatIn

```ts
function affineTransformConcatIn(t1: AffineTransform, t2: AffineTransform): AffineTransform
```

Concatenates two transforms in place into t1.

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformEqualToTransform

```ts
function affineTransformEqualToTransform(t1: AffineTransform, t2: AffineTransform): boolean
```

Checks whether two affine transforms are equal.

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformIdentity

```ts
function affineTransformIdentity(): AffineTransform
```

Creates an identity transform matrix (legacy alias, deprecated).

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformInvert

```ts
function affineTransformInvert(t: AffineTransform): AffineTransform
```

Computes the inverse of an affine transform.

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformInvertOut

```ts
function affineTransformInvertOut(t: AffineTransform, out: AffineTransform): void
```

Computes the inverse of an affine transform into out.

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformMake

```ts
function affineTransformMake(a: number, b: number, c: number, d: number, tx: number, ty: number): AffineTransform
```

Creates an affine transform from six components.

| Parameter | Description |
| --- | --- |
| `value` | a component |
| `value` | b component |
| `value` | c component |
| `value` | d component |
| `value` | x translation |
| `value` | y translation |

Returns: An affine transform

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformMakeIdentity

```ts
function affineTransformMakeIdentity(): AffineTransform
```

Creates an identity transform matrix.

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformRotate

```ts
function affineTransformRotate(aTransform: AffineTransform, anAngle: number): AffineTransform
```

Appends a rotation to a transform.

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformScale

```ts
function affineTransformScale(t: AffineTransform, sx: number, sy: number): AffineTransform
```

Appends a scale to a transform.

<!-- source: core/cocoa/uAffineTransform.ts -->

## affineTransformTranslate

```ts
function affineTransformTranslate(t: AffineTransform, tx: number, ty: number): AffineTransform
```

Appends a translation to a transform.

<!-- source: core/cocoa/uAffineTransform.ts -->

## pointApplyAffineTransform

```ts
function pointApplyAffineTransform(point: Point | number, transOrY: AffineTransform | number, t?: AffineTransform): Point
```

Applies an affine transform to a point; accepts (point, t) or (x, y, t).

| Parameter | Description |
| --- | --- |
| `value` | A point or the x coordinate |
| `value` | A transform or the y coordinate |
| `value` | Transform in the (x, y, t) form |

Returns: The transformed point

<!-- source: core/cocoa/uAffineTransform.ts -->

## rectApplyAffineTransform

```ts
function rectApplyAffineTransform(value: Rect, anAffineTransform: AffineTransform): Rect
```

Applies an affine transform to a rect and returns the smallest enclosing rect.

<!-- source: core/cocoa/uAffineTransform.ts -->

## sizeApplyAffineTransform

```ts
function sizeApplyAffineTransform(size: Size, t: AffineTransform): Size
```

Applies an affine transform to a size.

<!-- source: core/cocoa/uAffineTransform.ts -->
