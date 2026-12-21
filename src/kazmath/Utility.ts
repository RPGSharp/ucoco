/**
 * 2D vector structure; the minimal shape shared by kazmath modules.
 */
export interface Vec2Like {
    x: number
    y: number
}

/**
 * 3D vector structure.
 */
export interface Vec3Like {
    x: number
    y: number
    z: number
    fill(x: Vec3Like | number, y?: number, z?: number): Vec3Like
    length(): number
    lengthSq(): number
    normalize(): Vec3Like
    cross(vec: Vec3Like): Vec3Like
    dot(vec: Vec3Like): number
    add(vec: Vec3Like): Vec3Like
    subtract(vec: Vec3Like): Vec3Like
    transform(mat4: Mat4Like): Vec3Like
    transformNormal(mat4: Mat4Like): Vec3Like
    transformCoord(mat4: Mat4Like): Vec3Like
    scale(s: number): Vec3Like
    equals(vec: Vec3Like): boolean
    inverseTransform(mat4: Mat4Like): Vec3Like
    inverseTransformNormal(mat4: Mat4Like): Vec3Like
    assignFrom(vec?: Vec3Like): Vec3Like
    toTypeArray(): Float32Array
}

/**
 * 3D vector constructor, including the legacy static `zero` method.
 */
export interface Vec3Constructor {
    new (x?: Vec3Like | number, y?: number, z?: number): Vec3Like
    zero(vec: Vec3Like): Vec3Like
}

/**
 * Quaternion structure: x/y/z are the imaginary parts, w the real part.
 */
export interface QuaternionLike {
    x: number
    y: number
    z: number
    w: number
    conjugate(quaternion: QuaternionLike): QuaternionLike
    dot(quaternion: QuaternionLike): number
    exponential(): QuaternionLike
    identity(): QuaternionLike
    inverse(): QuaternionLike
    isIdentity(): boolean
    length(): number
    lengthSq(): number
    multiply(quaternion: QuaternionLike): QuaternionLike
    normalize(): QuaternionLike
    rotationAxis(axis: Vec3Like, angle: number): QuaternionLike
    slerp(quaternion: QuaternionLike, t: number): QuaternionLike
    toAxisAndAngle(): { axis: Vec3Like; angle: number }
    scale(s: number): QuaternionLike
    assignFrom(quaternion: QuaternionLike): QuaternionLike
    add(quaternion: QuaternionLike): QuaternionLike
    multiplyVec3(vec: Vec3Like): Vec3Like
}

/**
 * Quaternion constructor, including legacy static factory methods.
 */
export interface QuaternionConstructor {
    new (x?: QuaternionLike | number, y?: number, z?: number, w?: number): QuaternionLike
    rotationMatrix(mat3: Mat3Like | null): QuaternionLike | null
    rotationYawPitchRoll(yaw: number, pitch: number, roll: number): QuaternionLike
    rotationBetweenVec3(vec1: Vec3Like, vec2: Vec3Like, fallback: Vec3Like): QuaternionLike
}

/**
 * Plane structure: ax + by + cz + d = 0.
 */
export interface PlaneLike {
    a: number
    b: number
    c: number
    d: number
    dot(vec4: Vec4Like): number
    dotCoord(vec3: Vec3Like): number
    dotNormal(vec3: Vec3Like): number
    normalize(): PlaneLike
    classifyPoint(vec3: Vec3Like): number
}

/**
 * Plane constructor, including legacy constants and factory methods.
 */
export interface PlaneConstructor {
    new (a?: PlaneLike | number, b?: number, c?: number, d?: number): PlaneLike
    LEFT: number
    RIGHT: number
    BOTTOM: number
    TOP: number
    NEAR: number
    FAR: number
    POINT_INFRONT_OF_PLANE: number
    POINT_BEHIND_PLANE: number
    POINT_ON_PLANE: number
    fromPointNormal(point: Vec3Like, normal: Vec3Like): PlaneLike
    fromPoints(v1: Vec3Like, v2: Vec3Like, v3: Vec3Like): PlaneLike
}

/**
 * Axis-aligned bounding box structure.
 */
export interface AABBLike {
    min: Vec3Like
    max: Vec3Like
    containsPoint(point: Vec3Like): boolean
    assignFrom(aabb: AABBLike): void
}

/**
 * AABB constructor, including legacy static operations.
 */
export interface AABBConstructor {
    new (min?: Vec3Like, max?: Vec3Like): AABBLike
    containsPoint(point: Vec3Like, box: AABBLike): boolean
    assign(pOut: AABBLike, pIn: AABBLike): AABBLike
}

/**
 * 4D vector structure.
 */
export interface Vec4Like {
    x: number
    y: number
    z: number
    w: number
    fill(x: Vec4Like | number, y?: number, z?: number, w?: number): void
    add(vec?: Vec4Like): Vec4Like
    dot(vec: Vec4Like): number
    length(): number
    lengthSq(): number
    lerp(vec: Vec4Like, t: number): Vec4Like
    normalize(): Vec4Like
    scale(s: number): Vec4Like
    subtract(vec: Vec4Like): void
    transform(mat4: Mat4Like): Vec4Like
    equals(vec: Vec4Like): boolean
    assignFrom(vec: Vec4Like): Vec4Like
    toTypeArray(): Float32Array
}

/**
 * 4D vector constructor, including the legacy static `transformArray` method.
 */
export interface Vec4Constructor {
    new (x?: Vec4Like | number, y?: number, z?: number, w?: number): Vec4Like
    transformArray(vecArray: Vec4Like[], mat4: Mat4Like): Vec4Like[]
}

/**
 * 2D vector instance; method signatures match legacy `math.Vec2.prototype`.
 */
export interface Vec2 extends Vec2Like {
    fill(x: number, y: number): void
    length(): number
    lengthSq(): number
    normalize(): Vec2
    add(vec: Vec2Like): Vec2
    dot(vec: Vec2Like): number
    subtract(vec: Vec2Like): Vec2
    transform(mat3: Mat3Like): Vec2
    scale(s: number): Vec2
    equals(vec: Vec2Like): boolean
}

/**
 * 2D vector constructor, including legacy static operations.
 */
export interface Vec2Constructor {
    new (x?: Vec2Like | number, y?: number): Vec2
    add(pOut: Vec2Like, pV1: Vec2Like, pV2: Vec2Like): Vec2Like
    subtract(pOut: Vec2Like, pV1: Vec2Like, pV2: Vec2Like): Vec2Like
    scale(pOut: Vec2Like, pIn: Vec2Like, s: number): Vec2Like
}

/**
 * 2D ray structure: origin and direction.
 */
export interface Ray2Like {
    start: Vec2Like
    dir: Vec2Like
    fill(px: number, py: number, vx: number, vy: number): void
    intersectLineSegment(p1: Vec2Like, p2: Vec2Like, intersection: Vec2Like): boolean
    intersectTriangle(p1: Vec2Like, p2: Vec2Like, p3: Vec2Like, intersection: Vec2Like, normalOut?: Vec2Like): boolean
}

/**
 * 2D ray constructor.
 */
export interface Ray2Constructor {
    new (start?: Vec2Like, dir?: Vec2Like): Ray2Like
}

/**
 * 3x3 matrix structure storing 9 elements in row-major order.
 */
export interface Mat3Like {
    mat: Float32Array
}

/**
 * 3x3 matrix instance; methods match legacy `math.Matrix3.prototype`.
 */
export interface Matrix3Like extends Mat3Like {
    fill(mat3: Matrix3Like): Matrix3Like
    adjugate(): Matrix3Like
    identity(): Matrix3Like
    inverse(determinate: number): Matrix3Like
    isIdentity(): boolean
    transpose(): Matrix3Like
    determinant(): number
    multiply(mat3: Matrix3Like): Matrix3Like
    multiplyScalar(factor: number): Matrix3Like
    assignFrom(matIn: Matrix3Like): Matrix3Like
    equals(mat3: Matrix3Like): boolean
    rotationToAxisAngle(): { axis: Vec3Like; angle: number }
}

/**
 * 3x3 matrix constructor, including legacy static factory methods.
 */
export interface Matrix3Constructor {
    new (mat3?: Matrix3Like): Matrix3Like
    rotationAxisAngle(axis: Vec3Like, radians: number): Matrix3Like
    createByRotationX(radians: number): Matrix3Like
    createByRotationY(radians: number): Matrix3Like
    createByRotationZ(radians: number): Matrix3Like
    createByRotation(radians: number): Matrix3Like
    createByScale(x: number, y: number): Matrix3Like
    createByTranslation(x: number, y: number): Matrix3Like
    createByQuaternion(quaternion: QuaternionLike | null): Matrix3Like | null
}

/**
 * 4x4 matrix structure storing 16 elements in row-major order.
 */
export interface Mat4Like {
    mat: Float32Array
}

/**
 * 4x4 matrix instance; methods match legacy `math.Matrix4.prototype`.
 */
export interface Matrix4Like extends Mat4Like {
    fill(scalarArr: Float32Array | number[]): Matrix4Like
    identity(): Matrix4Like
    get(row: number, col: number): number
    set(row: number, col: number, value: number): void
    swap(r1: number, c1: number, r2: number, c2: number): void
    inverse(): Matrix4Like | null
    isIdentity(): boolean
    transpose(): Matrix4Like
    multiply(mat4: Matrix4Like): Matrix4Like
    assignFrom(mat4: Matrix4Like): Matrix4Like
    equals(mat4: Matrix4Like): boolean
    getUpVec3(): Vec3Like
    getRightVec3(): Vec3Like
    getForwardVec3(): Vec3Like
    lookAt(eyeVec: Vec3Like, centerVec: Vec3Like, upVec: Vec3Like): Matrix4Like
    extractRotation(): Matrix3Like
    extractPlane(planeType: number): PlaneLike
    toAxisAndAngle(): { axis: Vec3Like; angle: number }
}

/**
 * 4x4 matrix constructor, including legacy static factory methods.
 */
export interface Matrix4Constructor {
    new (mat4?: Matrix4Like): Matrix4Like
    _gaussj(a: Matrix4Like, b: Matrix4Like): boolean
    createByRotationX(radians: number, matrix?: Matrix4Like): Matrix4Like
    createByRotationY(radians: number, matrix?: Matrix4Like): Matrix4Like
    createByRotationZ(radians: number, matrix?: Matrix4Like): Matrix4Like
    createByPitchYawRoll(pitch: number, yaw: number, roll: number, matrix?: Matrix4Like): Matrix4Like
    createByQuaternion(quaternion: QuaternionLike, matrix?: Matrix4Like): Matrix4Like
    createByRotationTranslation(rotation: Matrix3Like, translation: Vec3Like, matrix?: Matrix4Like): Matrix4Like
    createByScale(x: number, y: number, z: number, matrix?: Matrix4Like): Matrix4Like
    createByTranslation(x: number, y: number, z: number, matrix?: Matrix4Like): Matrix4Like
    createPerspectiveProjection(fovY: number, aspect: number, zNear: number, zFar: number): Matrix4Like | null
    createOrthographicProjection(left: number, right: number, bottom: number, top: number, nearVal: number, farVal: number): Matrix4Like
    createByAxisAndAngle(axis: Vec3Like, radians: number, matrix?: Matrix4Like): Matrix4Like
}

/**
 * 4x4 matrix stack instance; kazmath's matrix stack abstraction.
 */
export interface Matrix4StackLike {
    top: Matrix4Like | null
    stack: Matrix4Like[] | null
    lastUpdated: number
    _matrixPool?: Matrix4Like[] | null
    initialize(): void
    push(item?: Matrix4Like): void
    pop(): void
    release(): void
    _getFromPool(item: Matrix4Like): Matrix4Like
    _putInPool(matrix: Matrix4Like): void
}

/**
 * 4x4 matrix stack constructor.
 */
export interface Matrix4StackConstructor {
    new (top?: Matrix4Like | null, stack?: Matrix4Like[]): Matrix4StackLike
}

/**
 * kazmath math namespace. Submodules attach constructors such as Vec2 and Mat4 on load; the explicit interface covers typed members and the index signature holds untyped mount points.
 */
export interface MathNamespace {
    EPSILON: number
    square(s: number): number
    almostEqual(lhs: number, rhs: number): boolean

    Vec2: Vec2Constructor
    Vec3: Vec3Constructor
    vec3: (x?: Vec3Like | number, y?: number, z?: number) => Vec3Like
    Vec4: Vec4Constructor
    AABB: AABBConstructor
    Plane: PlaneConstructor
    Ray2: Ray2Constructor
    Quaternion: QuaternionConstructor
    Matrix3: Matrix3Constructor
    Matrix4: Matrix4Constructor
    Matrix4Stack: Matrix4StackConstructor

    [key: string]: unknown
}

/**
 * Math namespace instance; remaining members are attached by submodules via import side effects.
 */
export const math: MathNamespace = {
    EPSILON: 1.0 / 64.0,
    square(s: number): number {
        return s * s
    },
    almostEqual(lhs: number, rhs: number): boolean {
        return lhs + math.EPSILON > rhs && lhs - math.EPSILON < rhs
    },
} as unknown as MathNamespace
