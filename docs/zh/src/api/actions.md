# 动作

动作通过 action manager 与 scheduler 驱动节点随时间变化。经典 `Action*` 系列仍然可用：间隔动作、缓动、瞬时动作、Catmull-Rom 路径、进度动作以及网格/3D 动作。

## 基本用法

```js
import { u } from 'ucoco'
const { moveTo, easeInOut, p } = u

const move = moveTo(1, p(200, 120))
const ease = easeInOut(move, 2)
sprite.runAction(ease)
```

常用操作：

- `runAction(action)` / `stopAction(action)` / `stopAllActions()`。
- `Action.clone()` 与 `Action.reverse()`。
- `Sequence`、`Spawn`、`Repeat`、`RepeatForever` 用于组合。
- `CallFunc` 用于在序列中插入回调。

## 注意事项

动作使用场景图单位（点与角度），而非物理单位。要移动绑定了物理刚体的 `PhysicsSprite`，应设置刚体位置或使用其同步辅助方法，而不要仅依赖位置动作。
