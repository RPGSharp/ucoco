# planck 物理

Box2D 与 Chipmunk 已被 `planck@1.x` 替代。旧的全局 `Box2D` 与 `cp` 对象不再存在。

## 访问

```js
import cc, { planck } from 'ucoco'

const world = new planck.World({ gravity: planck.Vec2(0, -10) })
const body = world.createDynamicBody(planck.Vec2(0, 0))
body.createFixture(
  planck.Polygon([planck.Vec2(0, 0), planck.Vec2(1, 0), planck.Vec2(0, 1)]),
  { density: 1, friction: 0.3 },
)
```

`cc.planck` 与包级 `planck` 导出是同一个模块对象。

## 单位

planck 使用米制，Cocos 节点使用点。`cc.PhysicsSprite` 通过 `PTMRatio`（默认 32）换算：

- body 位置（米）→ sprite 位置（点）；
- `setPosition(x, y)` → `body.setPosition(Vec2(x / PTMRatio, y / PTMRatio))`；
- body 角度 → sprite 旋转，符号取反。

## 调试渲染

```js
const debug = new cc.PhysicsDebugNode(world)
layer.addChild(debug)
```

`PhysicsDebugNode` 遍历 `world.getBodyList()` / `getFixtureList()` 与 `world.getJointList()`。支持绘制 distance、revolute 和 prismatic joint；groove 与 spring joint 不绘制。

## ColliderDetector

`ccs.ColliderDetector` 从代码定义的轮廓创建 planck polygon fixture。fixture 保存在 collider body 上，通过 `setFilterData` 写入过滤参数，并在 `updateTransform` 中用 `Polygon._set()` 重建顶点。
