# Actions

Actions animate nodes over time through the action manager and scheduler. The classic `cc.Action*` families remain available: interval actions, easing, instant actions, Catmull-Rom paths, progress actions and grid/3D actions.

## Basic usage

```js
const move = cc.moveTo(1, cc.p(200, 120))
const ease = cc.easeInOut(move, 2)
sprite.runAction(ease)
```

Common operations:

- `runAction(action)` / `stopAction(action)` / `stopAllActions()`.
- `Action.clone()` and `Action.reverse()`.
- `cc.Sequence`, `cc.Spawn`, `cc.Repeat`, `cc.RepeatForever` for composition.
- `cc.CallFunc` for callbacks inside a sequence.

## Notes

Actions operate on scene-graph units (points and degrees), not physics units. To move a physics-bound `PhysicsSprite`, set the body position or rely on its synchronization helpers rather than depending solely on a position action.
