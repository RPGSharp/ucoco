# Math (kazmath) API

> Generated from TSDoc comments in the source. Do not edit by hand.

## Symbols

## AABBConstructor

```ts
interface AABBConstructor
```

AABB constructor, including legacy static operations.

<!-- source: kazmath/Utility.ts -->

## AABBLike

```ts
interface AABBLike
```

Axis-aligned bounding box structure.

<!-- source: kazmath/Utility.ts -->

## current_stack

```ts
let current_stack: Matrix4StackLike | null
```

Matrix stack instances and the currently active stack.

<!-- source: kazmath/gl/Matrix.ts -->

## getMat4MultiplyValue

```ts
function getMat4MultiplyValue(pM1: Matrix4Like, pM2: Matrix4Like): Float32Array
```

Returns the product of two matrices as a Float32Array.

<!-- source: kazmath/Mat4.ts -->

## getMat4MultiplyValueSIMD

```ts
function getMat4MultiplyValueSIMD(pM1: Mat4Like, pM2: Mat4Like): Matrix4Like
```

Module-level SIMD multiply-value entry: returns the product matrix.

<!-- source: kazmath/Mat4SIMD.ts -->

## initialized

```ts
const initialized: any
```

Legacy compatibility export, always undefined.

<!-- source: kazmath/gl/Matrix.ts -->

## KM_GL_MODELVIEW

```ts
const KM_GL_MODELVIEW: 5888
```

kazmath matrix mode constants.

<!-- source: kazmath/gl/Matrix.ts -->

## KM_GL_PROJECTION

```ts
const KM_GL_PROJECTION: 5889
```

kazmath matrix mode constants.

<!-- source: kazmath/gl/Matrix.ts -->

## KM_GL_TEXTURE

```ts
const KM_GL_TEXTURE: 5890
```

kazmath matrix mode constants.

<!-- source: kazmath/gl/Matrix.ts -->

## km_mat4_stack

```ts
const km_mat4_stack: typeof Matrix4StackImpl
```

Exported constructor alias.

<!-- source: kazmath/gl/Mat4Stack.ts -->

## km_mat4_stack_pop

```ts
function km_mat4_stack_pop(stack: Matrix4StackLike, _pOut?: Matrix4Like | null): void
```

Compatibility helper: pops the stack (legacy global entry).

<!-- source: kazmath/gl/Mat4Stack.ts -->

## km_mat4_stack_push

```ts
function km_mat4_stack_push(stack: Matrix4StackLike, item?: Matrix4Like): void
```

Compatibility helper: pushes the stack (legacy global entry).

<!-- source: kazmath/gl/Mat4Stack.ts -->

## km_mat4_stack_release

```ts
function km_mat4_stack_release(stack: Matrix4StackLike): void
```

Compatibility helper: frees the stack (legacy global entry).

<!-- source: kazmath/gl/Mat4Stack.ts -->

## kmGLFreeAll

```ts
let kmGLFreeAll: () => void
```

Frees the three matrix stacks and resets state.

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLGetMatrix

```ts
let kmGLGetMatrix: (mode: number, pOut: Matrix4Like) => void
```

Reads the top of the given matrix stack into pOut.

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLLoadIdentity

```ts
let kmGLLoadIdentity: () => void
```

Sets the current stack top to the identity matrix.

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLLoadMatrix

```ts
let kmGLLoadMatrix: (pIn: Matrix4Like) => void
```

Assigns the given matrix to the current stack top.

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLMatrixMode

```ts
let kmGLMatrixMode: (mode: number) => void
```

Switches the current matrix stack.

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLMultMatrix

```ts
let kmGLMultMatrix: (pIn: Matrix4Like) => void
```

Multiplies the current stack top by the given matrix.

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLPopMatrix

```ts
let kmGLPopMatrix: () => void
```

Pops the stack top.

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLPushMatrix

```ts
let kmGLPushMatrix: () => void
```

Pushes a copy of the current stack top.

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLPushMatrixWitMat4

```ts
let kmGLPushMatrixWitMat4: (saveMat: Matrix4Like) => void
```

Pushes the given matrix as the new stack top.

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLRotatef

```ts
let kmGLRotatef: (angle: number, x: number, y: number, z: number) => void
```

Rotates the current matrix.

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLScalef

```ts
let kmGLScalef: (x: number, y: number, z: number) => void
```

Scales the current matrix.

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLTranslatef

```ts
let kmGLTranslatef: (x: number, y: number, z: number) => void
```

Translates the current matrix.

<!-- source: kazmath/gl/Matrix.ts -->

## kmMat3

```ts
const kmMat3: typeof Matrix3Impl
```

Exported constructor alias.

<!-- source: kazmath/Mat3.ts -->

## kmMat4

```ts
const kmMat4: typeof Matrix4Impl
```

Exported constructor alias.

<!-- source: kazmath/Mat4.ts -->

## kmMat4Assign

```ts
function kmMat4Assign(pOut: Matrix4Like, pIn: Matrix4Like): Matrix4Like
```

Assigns pIn to pOut.

<!-- source: kazmath/Mat4.ts -->

## kmMat4AssignSIMD

```ts
function kmMat4AssignSIMD(pOut: Matrix4Like, pIn: Matrix4Like): Matrix4Like
```

Module-level SIMD assignment entry.

<!-- source: kazmath/Mat4SIMD.ts -->

## kmMat4Identity

```ts
function kmMat4Identity(pOut: Matrix4Like): Matrix4Like
```

Sets a matrix to identity and returns it.

<!-- source: kazmath/Mat4.ts -->

## kmMat4Inverse

```ts
function kmMat4Inverse(pOut: Matrix4Like, pM: Matrix4Like): Matrix4Like | null
```

Computes the inverse of pM into pOut; returns null when not invertible.

<!-- source: kazmath/Mat4.ts -->

## kmMat4InverseSIMD

```ts
function kmMat4InverseSIMD(pOut: Matrix4Like, pM: Matrix4Like): Matrix4Like
```

Module-level SIMD inverse matrix entry.

<!-- source: kazmath/Mat4SIMD.ts -->

## kmMat4LookAt

```ts
function kmMat4LookAt(pOut: Matrix4Like, pEye: Vec3Like, pCenter: Vec3Like, pUp: Vec3Like): Matrix4Like
```

Builds a look-at matrix.

<!-- source: kazmath/Mat4.ts -->

## kmMat4LookAtSIMD

```ts
function kmMat4LookAtSIMD(pOut: Matrix4Like, pEye: Vec3Like, pCenter: Vec3Like, pUp: Vec3Like): Matrix4Like
```

Module-level SIMD look-at matrix entry.

<!-- source: kazmath/Mat4SIMD.ts -->

## kmMat4Multiply

```ts
function kmMat4Multiply(pOut: Matrix4Like, pM1: Matrix4Like, pM2: Matrix4Like): Matrix4Like
```

pOut = pM1 * pM2.

<!-- source: kazmath/Mat4.ts -->

## kmMat4MultiplySIMD

```ts
function kmMat4MultiplySIMD(pOut: Matrix4Like, pM1: Matrix4Like, pM2: Matrix4Like): Matrix4Like
```

Module-level SIMD matrix multiplication entry.

<!-- source: kazmath/Mat4SIMD.ts -->

## kmMat4OrthographicProjection

```ts
function kmMat4OrthographicProjection(pOut: Matrix4Like, left: number, right: number, bottom: number, top: number, nearVal: number, farVal: number): Matrix4Like
```

Builds an orthographic projection matrix.

<!-- source: kazmath/Mat4.ts -->

## kmMat4PerspectiveProjection

```ts
function kmMat4PerspectiveProjection(pOut: Matrix4Like, fovY: number, aspect: number, zNear: number, zFar: number): Matrix4Like | null
```

Builds a perspective projection matrix; returns null for invalid arguments.

<!-- source: kazmath/Mat4.ts -->

## kmMat4RotationAxisAngle

```ts
function kmMat4RotationAxisAngle(pOut: Matrix4Like, axis: Vec3Like, radians: number): Matrix4Like
```

Builds a rotation matrix from an axis and angle.

<!-- source: kazmath/Mat4.ts -->

## kmMat4Translation

```ts
function kmMat4Translation(pOut: Matrix4Like, x: number, y: number, z: number): Matrix4Like
```

Builds a translation matrix.

<!-- source: kazmath/Mat4.ts -->

## kmPlane

```ts
const kmPlane: typeof PlaneImpl
```

Exported alias of the plane constructor for direct use by other modules.

<!-- source: kazmath/Plane.ts -->

## kmQuaternion

```ts
const kmQuaternion: typeof QuaternionImpl
```

Exported alias of the quaternion constructor.

<!-- source: kazmath/Quaternion.ts -->

## kmVec3

```ts
const kmVec3: typeof Vec3Impl
```

Exported alias of the 3D vector constructor.

<!-- source: kazmath/Vec3.ts -->

## kmVec4

```ts
const kmVec4: typeof Vec4Impl
```

Exported alias of the 4D vector constructor.

<!-- source: kazmath/Vec4.ts -->

## lazyInitialize

```ts
let lazyInitialize: () => void
```

Lazily initializes the three matrix stacks and pushes identity matrices.

<!-- source: kazmath/gl/Matrix.ts -->

## Mat3Like

```ts
interface Mat3Like
```

3x3 matrix structure storing 9 elements in row-major order.

<!-- source: kazmath/Utility.ts -->

## Mat4Like

```ts
interface Mat4Like
```

4x4 matrix structure storing 16 elements in row-major order.

<!-- source: kazmath/Utility.ts -->

## math

```ts
const math: MathNamespace
```

Math namespace instance; remaining members are attached by submodules via import side effects.

<!-- source: kazmath/Utility.ts -->

## MathNamespace

```ts
interface MathNamespace
```

kazmath math namespace. Submodules attach constructors such as Vec2 and Mat4 on load; the explicit interface covers typed members and the index signature holds untyped mount points.

<!-- source: kazmath/Utility.ts -->

## Matrix3Constructor

```ts
interface Matrix3Constructor
```

3x3 matrix constructor, including legacy static factory methods.

<!-- source: kazmath/Utility.ts -->

## Matrix3Like

```ts
interface Matrix3Like
```

3x3 matrix instance; methods match legacy math.Matrix3.prototype.

<!-- source: kazmath/Utility.ts -->

## Matrix4Constructor

```ts
interface Matrix4Constructor
```

4x4 matrix constructor, including legacy static factory methods.

<!-- source: kazmath/Utility.ts -->

## Matrix4Like

```ts
interface Matrix4Like
```

4x4 matrix instance; methods match legacy math.Matrix4.prototype.

<!-- source: kazmath/Utility.ts -->

## Matrix4StackConstructor

```ts
interface Matrix4StackConstructor
```

4x4 matrix stack constructor.

<!-- source: kazmath/Utility.ts -->

## Matrix4StackLike

```ts
interface Matrix4StackLike
```

4x4 matrix stack instance; kazmath's matrix stack abstraction.

<!-- source: kazmath/Utility.ts -->

## modelview_matrix_stack

```ts
let modelview_matrix_stack: Matrix4StackLike | null
```

Matrix stack instances and the currently active stack.

<!-- source: kazmath/gl/Matrix.ts -->

## PlaneConstructor

```ts
interface PlaneConstructor
```

Plane constructor, including legacy constants and factory methods.

<!-- source: kazmath/Utility.ts -->

## PlaneLike

```ts
interface PlaneLike
```

Plane structure: ax + by + cz + d = 0.

<!-- source: kazmath/Utility.ts -->

## projection_matrix_stack

```ts
let projection_matrix_stack: Matrix4StackLike | null
```

Matrix stack instances and the currently active stack.

<!-- source: kazmath/gl/Matrix.ts -->

## QuaternionConstructor

```ts
interface QuaternionConstructor
```

Quaternion constructor, including legacy static factory methods.

<!-- source: kazmath/Utility.ts -->

## QuaternionLike

```ts
interface QuaternionLike
```

Quaternion structure: x/y/z are the imaginary parts, w the real part.

<!-- source: kazmath/Utility.ts -->

## Ray2Constructor

```ts
interface Ray2Constructor
```

2D ray constructor.

<!-- source: kazmath/Utility.ts -->

## Ray2Like

```ts
interface Ray2Like
```

2D ray structure: origin and direction.

<!-- source: kazmath/Utility.ts -->

## texture_matrix_stack

```ts
let texture_matrix_stack: Matrix4StackLike | null
```

Matrix stack instances and the currently active stack.

<!-- source: kazmath/gl/Matrix.ts -->

## Vec2

```ts
interface Vec2
```

2D vector instance; method signatures match legacy math.Vec2.prototype.

<!-- source: kazmath/Utility.ts -->

## Vec2Constructor

```ts
interface Vec2Constructor
```

2D vector constructor, including legacy static operations.

<!-- source: kazmath/Utility.ts -->

## Vec2Like

```ts
interface Vec2Like
```

2D vector structure; the minimal shape shared by kazmath modules.

<!-- source: kazmath/Utility.ts -->

## Vec3Constructor

```ts
interface Vec3Constructor
```

3D vector constructor, including the legacy static zero method.

<!-- source: kazmath/Utility.ts -->

## Vec3Like

```ts
interface Vec3Like
```

3D vector structure.

<!-- source: kazmath/Utility.ts -->

## Vec4Constructor

```ts
interface Vec4Constructor
```

4D vector constructor, including the legacy static transformArray method.

<!-- source: kazmath/Utility.ts -->

## Vec4Like

```ts
interface Vec4Like
```

4D vector structure.

<!-- source: kazmath/Utility.ts -->
