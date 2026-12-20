# Math and Utilities

ucoco keeps the geometry and math helpers used by the scene graph and actions.

## Geometry

- `cc.p(x, y)` creates a point.
- `cc.size(width, height)` creates a size.
- `cc.rect(x, y, width, height)` creates a rectangle.
- `cc.affineTransformMake(...)` and related helpers transform points and rectangles.

## Kazmath

The `cc.math` / `km*` matrix, vector and quaternion helpers remain under the `cc` namespace. They are useful for 3D actions, grid effects and shader setup.

## Compression

Zip/deflate helpers from the legacy runtime are kept for PNG and TMX decompression. The vendored zlib license remains in `licenses/`.
