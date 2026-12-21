# 类索引

这是常用类的精选索引，按导出区域分组。它沿用旧文档的结构，但不列出每个已移除的符号。

## `u`（核心）

- 生命周期：`game`、`director`、`view`、`loader`、`sys`。
- 场景图：`Node`、`Scene`、`Layer`、`LayerColor`、`Sprite`、`SpriteBatchNode`、`Label`、`LabelTTF`、`LabelBMFont`、`DrawNode`、`RenderTexture`。
- 动作：`Action`、`FiniteTimeAction`、`MoveTo`、`MoveBy`、`Sequence`、`Spawn`、`Repeat`、`CallFunc`、`Ease*`。
- 事件：`EventManager`、`EventListener`、`Touch`、`Mouse`、`Keyboard`。
- 资源：`Texture2D`、`SpriteFrame`、`SpriteFrameCache`、`TextureCache`、`AnimationCache`、`audioEngine`。
- 物理：`PhysicsSprite`、`PhysicsDebugNode`。
- 遗留 GUI：`Control`、`ControlButton`、`ScrollView`、`TableView`、`Scale9Sprite`。
- 文本输入：`EditBox`、`EditBoxDelegate`。
- 对象池：`pool`。

## `uStudio`（Cocos Studio 运行时，来自 `ucoco`）

`Armature`、`Bone`、`ArmatureAnimation`、`ActionTimeline`、`Timeline`、`Frame`、`TriggerObj`、`ColliderDetector`、`ColliderBody`、`ColliderFilter`。

## `uUI`（Cocos GUI 控件，来自 `ucoco`）

`Widget`、`Layout`、`Button`、`ImageView`、`Text`、`TextField`、`ScrollView`、`ListView`、`PageView`、`Slider`、`CheckBox`、`LoadingBar`、`RichText`、`VideoPlayer`、`WebView`。

## `planck`（物理）

`World`、`Body`、`Fixture`、`Polygon`、`Circle`、`Edge`、`Chain`、`Vec2`、`DistanceJoint`、`RevoluteJoint`、`PrismaticJoint`。

有意不出现的符号见[已移除 API](./removed-api.md)。
