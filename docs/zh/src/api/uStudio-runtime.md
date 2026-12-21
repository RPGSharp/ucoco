# uStudio 运行时

`u.uStudio` 保留了可完全通过代码创建和驱动的运行时类。编辑器资源 loader 层已移除。

```js
import { u } from 'ucoco'
const { uStudio } = u
```

## 可用部件

- `uStudio.Armature`、`uStudio.Bone`、`uStudio.ArmatureAnimation`。
- `uStudio.ActionTimeline`、`uStudio.Timeline`、`uStudio.Frame`。
- `uStudio.TriggerObj` 及组件类。
- `uStudio.ColliderDetector`，用于代码定义的碰撞轮廓。

## 示例

```js
import { u } from 'ucoco'
const { uStudio } = u

const armature = new uStudio.Armature()
const detector = uStudio.ColliderDetector.create()
detector.addContourData({ vertexList: [{ x: 0, y: 0 }, { x: 32, y: 0 }, { x: 32, y: 32 }] })
detector.setBody(planckBody)
detector.setActive(true)
```

## 物理桥接

`Armature#setBody` 通过 `body.setUserData(this)` 保存 armature，`getShapeList()` 遍历 planck fixture 形状。旧的 Chipmunk `body.data` / `body.shapeList` 语义不再适用。
