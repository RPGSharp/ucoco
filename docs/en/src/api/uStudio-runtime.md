# uStudio Runtime

`u.uStudio` keeps the runtime classes that can be created and driven entirely in code. The editor-export loader layer is removed.

```js
import { u } from 'ucoco'
const { uStudio } = u
```

## Available pieces

- `uStudio.Armature`, `uStudio.Bone`, `uStudio.ArmatureAnimation`.
- `uStudio.ActionTimeline`, `uStudio.Timeline`, `uStudio.Frame`.
- `uStudio.TriggerObj` and component classes.
- `uStudio.ColliderDetector` for code-defined collider contours.

## Example

```js
import { u } from 'ucoco'
const { uStudio } = u

const armature = new uStudio.Armature()
const detector = uStudio.ColliderDetector.create()
detector.addContourData({ vertexList: [{ x: 0, y: 0 }, { x: 32, y: 0 }, { x: 32, y: 32 }] })
detector.setBody(planckBody)
detector.setActive(true)
```

## Physics bridge

`Armature#setBody` stores the armature with `body.setUserData(this)`, and `getShapeList()` iterates planck fixture shapes. Old Chipmunk `body.data` / `body.shapeList` semantics no longer apply.
