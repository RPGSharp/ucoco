# Class Index

This is a curated index of commonly used classes, grouped by export area. It mirrors the structure of the legacy documentation without listing every removed symbol.

## `u` (core)

- Lifecycle: `game`, `director`, `view`, `loader`, `sys`.
- Scene graph: `Node`, `Scene`, `Layer`, `LayerColor`, `Sprite`, `SpriteBatchNode`, `Label`, `LabelTTF`, `LabelBMFont`, `DrawNode`, `RenderTexture`.
- Actions: `Action`, `FiniteTimeAction`, `MoveTo`, `MoveBy`, `Sequence`, `Spawn`, `Repeat`, `CallFunc`, `Ease*`.
- Events: `EventManager`, `EventListener`, `Touch`, `Mouse`, `Keyboard`.
- Resources: `Texture2D`, `SpriteFrame`, `SpriteFrameCache`, `TextureCache`, `AnimationCache`, `audioEngine`.
- Physics: `PhysicsSprite`, `PhysicsDebugNode`.
- Legacy GUI: `Control`, `ControlButton`, `ScrollView`, `TableView`, `Scale9Sprite`.
- Text input: `EditBox`, `EditBoxDelegate`.
- Pool: `pool`.

## `uStudio` (Cocos Studio runtime, from `ucoco`)

`Armature`, `Bone`, `ArmatureAnimation`, `ActionTimeline`, `Timeline`, `Frame`, `TriggerObj`, `ColliderDetector`, `ColliderBody`, `ColliderFilter`.

## `uUI` (Cocos GUI widgets, from `ucoco`)

`Widget`, `Layout`, `Button`, `ImageView`, `Text`, `TextField`, `ScrollView`, `ListView`, `PageView`, `Slider`, `CheckBox`, `LoadingBar`, `RichText`, `VideoPlayer`, `WebView`.

## `planck` (physics)

`World`, `Body`, `Fixture`, `Polygon`, `Circle`, `Edge`, `Chain`, `Vec2`, `DistanceJoint`, `RevoluteJoint`, `PrismaticJoint`.

See [Removed APIs](./removed-api.md) for symbols that intentionally do not appear here.
