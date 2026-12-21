# Planck 物理

Box2D 与 Chipmunk 已由 `planck@1.x` 取代。旧的全局 `Box2D` 与 `cp` 对象不再存在。

## 访问方式

```js
import { u } from 'ucoco'
const { planck, PhysicsDebugNode } = u

const world = new planck.World({ gravity: planck.Vec2(0, -10) })
const body = world.createDynamicBody(planck.Vec2(0, 0))
body.createFixture(
  planck.Polygon([planck.Vec2(0, 0), planck.Vec2(1, 0), planck.Vec2(0, 1)]),
  { density: 1, friction: 0.3 },
)
```

`u.PhysicsSprite` 与 `u.PhysicsDebugNode` 可通过命名空间访问。

## 单位

Planck 使用米，Cocos 节点使用点。`PhysicsSprite` 通过 `PTMRatio`（默认 32）换算：

- 刚体位置（米）→ 精灵位置（点）；
- `setPosition(x, y)` → `body.setPosition(Vec2(x / PTMRatio, y / PTMRatio))`；
- 刚体角度 → 精灵旋转，符号取反。

## 调试渲染

```js
const debug = new PhysicsDebugNode(world)
layer.addChild(debug)
```

`PhysicsDebugNode` 遍历 `world.getBodyList()` / `getFixtureList()` 与 `world.getJointList()`。距离关节、旋转关节与棱柱关节会被绘制；groove 与 spring 关节不会。

## ColliderDetector

`uStudio.ColliderDetector` 根据代码定义的轮廓创建 planck 多边形 fixture。它把 fixture 保存在碰撞刚体上，通过 `setFilterData` 应用过滤数据，并在 `updateTransform` 期间用 `Polygon._set()` 重建多边形顶点。
