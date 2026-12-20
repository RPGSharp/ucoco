# Spine

Spine 运行时仍位于 `cc.sp`，可以渲染由 Spine 数据构建的骨架，并通过代码驱动动画。

## 常用类

- `sp.Skeleton`、`sp.SkeletonAnimation`。
- `sp.SkeletonRenderer`。
- `sp.AnimationState` 与附件相关辅助类。

## 示例

```js
const skeleton = new sp.SkeletonAnimation('hero.json', 'hero.atlas')
skeleton.setAnimation(0, 'idle', true)
layer.addChild(skeleton)
```

## 范围

Spine 运行时的形态保持不变。编辑器导出的 `.skel` / `.json` 数据仍是动画输入；ucoco 只移除了无关的 Cocos Builder、Cocos Studio loader 与 GAF 链路。
