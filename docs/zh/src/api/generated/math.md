# 数学（kazmath） API

> 本页由源码 TSDoc 注释自动生成，请勿手工编辑。

## 符号

## AABBConstructor

```ts
interface AABBConstructor
```

轴对齐包围盒构造器：包含 legacy 静态运算方法。

<!-- source: kazmath/Utility.ts -->

## AABBLike

```ts
interface AABBLike
```

轴对齐包围盒结构。

<!-- source: kazmath/Utility.ts -->

## current_stack

```ts
let current_stack: Matrix4StackLike | null
```

矩阵栈实例与当前活动栈。

<!-- source: kazmath/gl/Matrix.ts -->

## getMat4MultiplyValue

```ts
function getMat4MultiplyValue(pM1: Matrix4Like, pM2: Matrix4Like): Float32Array
```

返回两个矩阵相乘的 Float32Array 结果。

<!-- source: kazmath/Mat4.ts -->

## getMat4MultiplyValueSIMD

```ts
function getMat4MultiplyValueSIMD(pM1: Mat4Like, pM2: Mat4Like): Matrix4Like
```

模块级 SIMD 乘法值入口：返回相乘结果矩阵。

<!-- source: kazmath/Mat4SIMD.ts -->

## initialized

```ts
const initialized: any
```

legacy 兼容导出，始终为 undefined。

<!-- source: kazmath/gl/Matrix.ts -->

## KM_GL_MODELVIEW

```ts
const KM_GL_MODELVIEW: 5888
```

kazmath 矩阵模式常量。

<!-- source: kazmath/gl/Matrix.ts -->

## KM_GL_PROJECTION

```ts
const KM_GL_PROJECTION: 5889
```

kazmath 矩阵模式常量。

<!-- source: kazmath/gl/Matrix.ts -->

## KM_GL_TEXTURE

```ts
const KM_GL_TEXTURE: 5890
```

kazmath 矩阵模式常量。

<!-- source: kazmath/gl/Matrix.ts -->

## km_mat4_stack

```ts
const km_mat4_stack: typeof Matrix4StackImpl
```

对外导出的构造器别名。

<!-- source: kazmath/gl/Mat4Stack.ts -->

## km_mat4_stack_pop

```ts
function km_mat4_stack_pop(stack: Matrix4StackLike, _pOut?: Matrix4Like | null): void
```

兼容函数：出栈（legacy 全局运算入口）。

<!-- source: kazmath/gl/Mat4Stack.ts -->

## km_mat4_stack_push

```ts
function km_mat4_stack_push(stack: Matrix4StackLike, item?: Matrix4Like): void
```

兼容函数：压栈（legacy 全局运算入口）。

<!-- source: kazmath/gl/Mat4Stack.ts -->

## km_mat4_stack_release

```ts
function km_mat4_stack_release(stack: Matrix4StackLike): void
```

兼容函数：释放栈（legacy 全局运算入口）。

<!-- source: kazmath/gl/Mat4Stack.ts -->

## kmGLFreeAll

```ts
let kmGLFreeAll: () => void
```

释放三个矩阵栈并复位状态。

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLGetMatrix

```ts
let kmGLGetMatrix: (mode: number, pOut: Matrix4Like) => void
```

读取指定矩阵栈的栈顶到 pOut。

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLLoadIdentity

```ts
let kmGLLoadIdentity: () => void
```

将当前栈顶置为单位矩阵。

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLLoadMatrix

```ts
let kmGLLoadMatrix: (pIn: Matrix4Like) => void
```

从入参矩阵赋值当前栈顶。

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLMatrixMode

```ts
let kmGLMatrixMode: (mode: number) => void
```

切换当前矩阵栈。

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLMultMatrix

```ts
let kmGLMultMatrix: (pIn: Matrix4Like) => void
```

当前栈顶乘以入参矩阵。

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLPopMatrix

```ts
let kmGLPopMatrix: () => void
```

弹出栈顶。

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLPushMatrix

```ts
let kmGLPushMatrix: () => void
```

复制当前栈顶压栈。

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLPushMatrixWitMat4

```ts
let kmGLPushMatrixWitMat4: (saveMat: Matrix4Like) => void
```

用给定矩阵作为新栈顶并压栈。

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLRotatef

```ts
let kmGLRotatef: (angle: number, x: number, y: number, z: number) => void
```

旋转当前矩阵。

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLScalef

```ts
let kmGLScalef: (x: number, y: number, z: number) => void
```

缩放当前矩阵。

<!-- source: kazmath/gl/Matrix.ts -->

## kmGLTranslatef

```ts
let kmGLTranslatef: (x: number, y: number, z: number) => void
```

平移当前矩阵。

<!-- source: kazmath/gl/Matrix.ts -->

## kmMat3

```ts
const kmMat3: typeof Matrix3Impl
```

对外导出的构造器别名。

<!-- source: kazmath/Mat3.ts -->

## kmMat4

```ts
const kmMat4: typeof Matrix4Impl
```

对外导出的构造器别名。

<!-- source: kazmath/Mat4.ts -->

## kmMat4Assign

```ts
function kmMat4Assign(pOut: Matrix4Like, pIn: Matrix4Like): Matrix4Like
```

将 pIn 赋值给 pOut。

<!-- source: kazmath/Mat4.ts -->

## kmMat4AssignSIMD

```ts
function kmMat4AssignSIMD(pOut: Matrix4Like, pIn: Matrix4Like): Matrix4Like
```

模块级 SIMD 赋值入口。

<!-- source: kazmath/Mat4SIMD.ts -->

## kmMat4Identity

```ts
function kmMat4Identity(pOut: Matrix4Like): Matrix4Like
```

将矩阵置为单位矩阵并返回。

<!-- source: kazmath/Mat4.ts -->

## kmMat4Inverse

```ts
function kmMat4Inverse(pOut: Matrix4Like, pM: Matrix4Like): Matrix4Like | null
```

计算 pM 的逆存入 pOut；不可逆返回 null。

<!-- source: kazmath/Mat4.ts -->

## kmMat4InverseSIMD

```ts
function kmMat4InverseSIMD(pOut: Matrix4Like, pM: Matrix4Like): Matrix4Like
```

模块级 SIMD 逆矩阵入口。

<!-- source: kazmath/Mat4SIMD.ts -->

## kmMat4LookAt

```ts
function kmMat4LookAt(pOut: Matrix4Like, pEye: Vec3Like, pCenter: Vec3Like, pUp: Vec3Like): Matrix4Like
```

构造观察矩阵。

<!-- source: kazmath/Mat4.ts -->

## kmMat4LookAtSIMD

```ts
function kmMat4LookAtSIMD(pOut: Matrix4Like, pEye: Vec3Like, pCenter: Vec3Like, pUp: Vec3Like): Matrix4Like
```

模块级 SIMD 观察矩阵入口。

<!-- source: kazmath/Mat4SIMD.ts -->

## kmMat4Multiply

```ts
function kmMat4Multiply(pOut: Matrix4Like, pM1: Matrix4Like, pM2: Matrix4Like): Matrix4Like
```

pOut = pM1 * pM2。

<!-- source: kazmath/Mat4.ts -->

## kmMat4MultiplySIMD

```ts
function kmMat4MultiplySIMD(pOut: Matrix4Like, pM1: Matrix4Like, pM2: Matrix4Like): Matrix4Like
```

模块级 SIMD 矩阵乘法入口。

<!-- source: kazmath/Mat4SIMD.ts -->

## kmMat4OrthographicProjection

```ts
function kmMat4OrthographicProjection(pOut: Matrix4Like, left: number, right: number, bottom: number, top: number, nearVal: number, farVal: number): Matrix4Like
```

构造正交投影矩阵。

<!-- source: kazmath/Mat4.ts -->

## kmMat4PerspectiveProjection

```ts
function kmMat4PerspectiveProjection(pOut: Matrix4Like, fovY: number, aspect: number, zNear: number, zFar: number): Matrix4Like | null
```

构造透视投影矩阵；参数非法返回 null。

<!-- source: kazmath/Mat4.ts -->

## kmMat4RotationAxisAngle

```ts
function kmMat4RotationAxisAngle(pOut: Matrix4Like, axis: Vec3Like, radians: number): Matrix4Like
```

由轴与角度构造旋转矩阵。

<!-- source: kazmath/Mat4.ts -->

## kmMat4Translation

```ts
function kmMat4Translation(pOut: Matrix4Like, x: number, y: number, z: number): Matrix4Like
```

构造平移矩阵。

<!-- source: kazmath/Mat4.ts -->

## kmPlane

```ts
const kmPlane: typeof PlaneImpl
```

对外导出的平面构造器别名，供其他模块直接使用。

<!-- source: kazmath/Plane.ts -->

## kmQuaternion

```ts
const kmQuaternion: typeof QuaternionImpl
```

对外导出的四元数构造器别名。

<!-- source: kazmath/Quaternion.ts -->

## kmVec3

```ts
const kmVec3: typeof Vec3Impl
```

对外导出的三维向量构造器别名。

<!-- source: kazmath/Vec3.ts -->

## kmVec4

```ts
const kmVec4: typeof Vec4Impl
```

对外导出的四维向量构造器别名。

<!-- source: kazmath/Vec4.ts -->

## lazyInitialize

```ts
let lazyInitialize: () => void
```

惰性初始化三个矩阵栈，并压入单位矩阵。

<!-- source: kazmath/gl/Matrix.ts -->

## Mat3Like

```ts
interface Mat3Like
```

3x3 矩阵结构：按行主序存放 9 个元素。

<!-- source: kazmath/Utility.ts -->

## Mat4Like

```ts
interface Mat4Like
```

4x4 矩阵结构：按行主序存放 16 个元素。

<!-- source: kazmath/Utility.ts -->

## math

```ts
const math: MathNamespace
```

数学命名空间实例；其余成员由各子模块在导入副作用中补全。

<!-- source: kazmath/Utility.ts -->

## MathNamespace

```ts
interface MathNamespace
```

kazmath 数学命名空间。各子模块在加载时向 `math` 挂载构造器（Vec2、Mat4 等）；显式接口描述已 TS 化的成员，索引签名容纳尚未类型化的挂载点。

<!-- source: kazmath/Utility.ts -->

## Matrix3Constructor

```ts
interface Matrix3Constructor
```

3x3 矩阵构造器：包含 legacy 静态工厂方法。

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

4x4 矩阵构造器：包含 legacy 静态工厂方法。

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

4x4 矩阵栈构造器。

<!-- source: kazmath/Utility.ts -->

## Matrix4StackLike

```ts
interface Matrix4StackLike
```

4x4 矩阵栈实例：kazmath 的矩阵堆栈抽象。

<!-- source: kazmath/Utility.ts -->

## modelview_matrix_stack

```ts
let modelview_matrix_stack: Matrix4StackLike | null
```

矩阵栈实例与当前活动栈。

<!-- source: kazmath/gl/Matrix.ts -->

## PlaneConstructor

```ts
interface PlaneConstructor
```

平面构造器：包含 legacy 常量与工厂方法。

<!-- source: kazmath/Utility.ts -->

## PlaneLike

```ts
interface PlaneLike
```

平面结构：ax + by + cz + d = 0。

<!-- source: kazmath/Utility.ts -->

## projection_matrix_stack

```ts
let projection_matrix_stack: Matrix4StackLike | null
```

矩阵栈实例与当前活动栈。

<!-- source: kazmath/gl/Matrix.ts -->

## QuaternionConstructor

```ts
interface QuaternionConstructor
```

四元数构造器：包含 legacy 静态工厂方法。

<!-- source: kazmath/Utility.ts -->

## QuaternionLike

```ts
interface QuaternionLike
```

四元数结构：x/y/z 为虚部，w 为实部。

<!-- source: kazmath/Utility.ts -->

## Ray2Constructor

```ts
interface Ray2Constructor
```

二维射线构造器。

<!-- source: kazmath/Utility.ts -->

## Ray2Like

```ts
interface Ray2Like
```

二维射线结构：起点与方向。

<!-- source: kazmath/Utility.ts -->

## texture_matrix_stack

```ts
let texture_matrix_stack: Matrix4StackLike | null
```

矩阵栈实例与当前活动栈。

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

二维向量构造器：包含 legacy 静态运算方法。

<!-- source: kazmath/Utility.ts -->

## Vec2Like

```ts
interface Vec2Like
```

二维向量结构：kazmath 各模块共用的最小形状。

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

三维向量结构。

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

四维向量结构。

<!-- source: kazmath/Utility.ts -->
