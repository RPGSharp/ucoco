# 类索引

这里按命名空间整理常用类索引，结构与遗留文档一致，但不列出已移除的符号。

## `cc`

- 生命周期：`game`、`director`、`view`、`loader`、`sys`。
- 场景图：`Node`、`Scene`、`Layer`、`LayerColor`、`Sprite`、`SpriteBatchNode`、`Label`、`LabelTTF`、`LabelBMFont`、`DrawNode`、`RenderTexture`。
- 动作：`Action`、`FiniteTimeAction`、`MoveTo`、`MoveBy`、`Sequence`、`Spawn`、`Repeat`、`CallFunc`、`Ease*`。
- 事件：`EventManager`、`EventListener`、`Touch`、`Mouse`、`Keyboard`。
- 资源：`Texture2D`、`SpriteFrame`、`SpriteFrameCache`、`TextureCache`、`AnimationCache`、`audioEngine`。
- 物理：`PhysicsSprite`、`PhysicsDebugNode`。
- 旧 GUI：`Control`、`ControlButton`、`ScrollView`、`TableView`、`Scale9Sprite`。
- 文本输入：`EditBox`、`EditBoxDelegate`。
- 对象池：`pool`。

## `ccs`

`Armature`、`Bone`、`ArmatureAnimation`、`ActionTimeline`、`Timeline`、`Frame`、`TriggerObj`、`ColliderDetector`、`ColliderBody`、`ColliderFilter`。

## `ccui`

`Widget`、`Layout`、`Button`、`ImageView`、`Text`、`TextField`、`ScrollView`、`ListView`、`PageView`、`Slider`、`CheckBox`、`LoadingBar`、`RichText`、`VideoPlayer`、`WebView`。

## `sp`

`Skeleton`、`SkeletonAnimation`、`SkeletonRenderer`、`AnimationState`。

## `planck`

`World`、`Body`、`Fixture`、`Polygon`、`Circle`、`Edge`、`Chain`、`Vec2`、`DistanceJoint`、`RevoluteJoint`、`PrismaticJoint`。

有意未列出的符号见[已移除 API](./removed-api.md)。
