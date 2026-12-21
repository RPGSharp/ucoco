# Math and Utilities

ucoco keeps the geometry and math helpers used by the scene graph and actions. The signature-level reference for these modules is generated from source comments; see the [generated API reference](./generated/README.md).

## Geometry

Use the factory helpers rather than constructing the classes directly:

- `p(x, y)` creates a point, `size(width, height)` creates a size, and `rect(x, y, width, height)` creates a rectangle.
- `pointEqualToPoint`, `sizeEqualToSize` and `rectEqualToRect` compare values.
- `rectContainsRect`, `rectIntersectsRect`, `rectOverlapsRect`, `rectUnion` and `rectIntersection` handle rectangle relationships.

See [generated Geometry](./generated/geometry.md) and [generated Affine Transform](./generated/affine-transform.md).

## Kazmath

The `km*` matrix, vector and quaternion helpers remain available for 3D actions, grid effects and shader setup. See [generated Math](./generated/math.md).

## Compression

PNG and TMX resource decompression is provided by [pako](https://github.com/nodeca/pako), bundled into the ESM output. The legacy `Codec` / `unzip*` facades keep their original signatures; the public `Zlib` export was removed. See [generated Compression](./generated/compression.md) and the [license appendix](../appendix/licenses.md).
