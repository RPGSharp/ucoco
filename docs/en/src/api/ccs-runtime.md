# Cocos Studio Runtime

`cc.ccs` keeps the runtime classes that can be created and driven entirely in code. The editor-export loader layer (`ccs.load`, JSON/exportjson parsers) is removed.

## Available pieces

- `ccs.Armature`, `ccs.Bone`, `ccs.ArmatureAnimation`.
- `ccs.ActionTimeline`, `ccs.Timeline`, `ccs.Frame`.
- `ccs.TriggerObj` and component classes.
- `ccs.ColliderDetector` for code-defined collider contours.

## Example

```js
const armature = new cc.ccs.Armature()
const detector = cc.ccs.ColliderDetector.create()
detector.addContourData({ vertexList: [{ x: 0, y: 0 }, { x: 32, y: 0 }, { x: 32, y: 32 }] })
detector.setBody(planckBody)
detector.setActive(true)
```

## Physics bridge

`Armature#setBody` stores the armature with `body.setUserData(this)`, and `getShapeList()` iterates planck fixture shapes. Old Chipmunk `body.data` / `body.shapeList` semantics no longer apply.
