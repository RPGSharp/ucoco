# 动作

动作通过 action manager 与 scheduler 驱动节点随时间变化。经典 `cc.Action*` 系列仍然可用：间隔动作、缓动、瞬时动作、Catmull-Rom 路径、进度动作以及网格/3D 动作。

## 基本用法

```js
const move = cc.moveTo(1, cc.p(200, 120))
const ease = cc.easeInOut(move, 2)
sprite.runAction(ease)
```

常用操作：

- `runAction(action)` / `stopAction(action)` / `stopAllActions()`。
- `Action.clone()` 与 `Action.reverse()`。
- `cc.Sequence`、`cc.Spawn`、`cc.Repeat`、`cc.RepeatForever` 用于组合。
- `cc.CallFunc` 用于在序列中插入回调。

## 注意

动作使用场景图单位（点与角度），不是物理单位。若要移动绑定物理 body 的 `PhysicsSprite`，应设置 body 位置或依赖其同步逻辑，而不要只依赖位置动作。
