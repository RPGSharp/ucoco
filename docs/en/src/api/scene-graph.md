# Scene Graph

The scene graph keeps the familiar Cocos hierarchy: `Scene` contains `Layer`, and layers contain `Node`, `Sprite`, `Label`, menus, particles and other display objects.

## Creating a scene

```js
import { u } from 'ucoco'
const { Scene, LayerColor, Sprite, color, p, director } = u

const scene = new Scene()
const layer = new LayerColor(color(30, 30, 30, 255))
scene.addChild(layer)

const sprite = new Sprite()
sprite.setPosition(p(100, 100))
layer.addChild(sprite)

director.runScene(scene)
```

## Node operations

Common node operations include `addChild`, `removeChild`, `removeFromParent`, `setPosition`, `setContentSize`, `getBoundingBox`, `scheduleUpdate` and `unscheduleUpdate`.

Node transforms are still expressed in points. Physics bodies use metres; see [Planck Physics](./planck-physics.md) for conversion details.

## Renderers

Both `renderMode: 0` (Canvas) and `renderMode: 1` (WebGL) are supported and exercised by the smoke tests.
