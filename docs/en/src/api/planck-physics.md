# Planck Physics

Box2D and Chipmunk were replaced by `planck@1.x`. The old global `Box2D` and `cp` objects no longer exist.

## Access

```js
import cc, { planck } from 'ucoco'

const world = new planck.World({ gravity: planck.Vec2(0, -10) })
const body = world.createDynamicBody(planck.Vec2(0, 0))
body.createFixture(
  planck.Polygon([planck.Vec2(0, 0), planck.Vec2(1, 0), planck.Vec2(0, 1)]),
  { density: 1, friction: 0.3 },
)
```

`cc.planck` and the package-level `planck` export are the same module object.

## Units

Planck uses metres; Cocos nodes use points. `cc.PhysicsSprite` converts with `PTMRatio` (default 32):

- body position in metres → sprite position in points;
- `setPosition(x, y)` → `body.setPosition(Vec2(x / PTMRatio, y / PTMRatio))`;
- body angle → sprite rotation with inverted sign.

## Debug rendering

```js
const debug = new cc.PhysicsDebugNode(world)
layer.addChild(debug)
```

`PhysicsDebugNode` traverses `world.getBodyList()` / `getFixtureList()` and `world.getJointList()`. Distance, revolute and prismatic joints are drawn; groove and spring joints are not.

## ColliderDetector

`ccs.ColliderDetector` creates planck polygon fixtures from code-defined contours. It stores fixtures on collider bodies, applies filter data through `setFilterData`, and rebuilds polygon vertices with `Polygon._set()` during `updateTransform`.
