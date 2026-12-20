# Spine

The Spine runtime remains under `cc.sp`. It can render skeletons built from Spine data and drive animations from code.

## Common classes

- `sp.Skeleton`, `sp.SkeletonAnimation`.
- `sp.SkeletonRenderer`.
- `sp.AnimationState` and attachment-related helpers.

## Example

```js
const skeleton = new sp.SkeletonAnimation('hero.json', 'hero.atlas')
skeleton.setAnimation(0, 'idle', true)
layer.addChild(skeleton)
```

## Scope

The Spine runtime itself is unchanged in shape. Editor-exported `.skel` / `.json` data is still input data for animations; ucoco only removed the unrelated Cocos Builder, Cocos Studio loader and GAF pipelines.
