# Cocos Studio 运行时

`cc.ccs` 保留可完全通过代码创建和驱动的运行时类。编辑器导出 loader 层（`ccs.load`、JSON/exportjson 解析器）已移除。

## 可用组成

- `ccs.Armature`、`ccs.Bone`、`ccs.ArmatureAnimation`。
- `ccs.ActionTimeline`、`ccs.Timeline`、`ccs.Frame`。
- `ccs.TriggerObj` 与组件类。
- `ccs.ColliderDetector`，用于以代码定义碰撞轮廓。

## 示例

```js
const armature = new cc.ccs.Armature()
const detector = cc.ccs.ColliderDetector.create()
detector.addContourData({ vertexList: [{ x: 0, y: 0 }, { x: 32, y: 0 }, { x: 32, y: 32 }] })
detector.setBody(planckBody)
detector.setActive(true)
```

## 物理桥接

`Armature#setBody` 通过 `body.setUserData(this)` 保存 armature；`getShapeList()` 遍历 planck fixture 形状。旧 Chipmunk 的 `body.data` / `body.shapeList` 语义不再适用。
