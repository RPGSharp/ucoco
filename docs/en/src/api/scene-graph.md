# Scene Graph

The scene graph keeps the familiar Cocos hierarchy: `Scene` contains `Layer`, and layers contain `Node`, `Sprite`, `Label`, menus, particles and other display objects.

## Creating a scene

```js
const scene = new cc.Scene()
const layer = new cc.LayerColor(cc.color(30, 30, 30, 255))
scene.addChild(layer)

const sprite = new cc.Sprite()
sprite.setPosition(cc.p(100, 100))
layer.addChild(sprite)

director.runScene(scene)
```

## Node operations

Common node operations include `addChild`, `removeChild`, `removeFromParent`, `setPosition`, `setContentSize`, `getBoundingBox`, `scheduleUpdate` and `unscheduleUpdate`.

Node transforms are still expressed in points. Physics bodies use metres; see [Planck Physics](./planck-physics.md) for conversion details.

## Renderers

Both `renderMode: 0` (Canvas) and `renderMode: 1` (WebGL) are supported and exercised by the smoke tests.
