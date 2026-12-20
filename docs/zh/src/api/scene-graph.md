# 场景图

场景图沿用 Cocos 的层级结构：`Scene` 包含 `Layer`，层中包含 `Node`、`Sprite`、`Label`、菜单、粒子及其他显示对象。

## 创建场景

```js
const scene = new cc.Scene()
const layer = new cc.LayerColor(cc.color(30, 30, 30, 255))
scene.addChild(layer)

const sprite = new cc.Sprite()
sprite.setPosition(cc.p(100, 100))
layer.addChild(sprite)

director.runScene(scene)
```

## 节点操作

常用节点操作包括 `addChild`、`removeChild`、`removeFromParent`、`setPosition`、`setContentSize`、`getBoundingBox`、`scheduleUpdate` 和 `unscheduleUpdate`。

节点变换仍以点为单位；物理 body 使用米制，换算说明见[planck 物理](./planck-physics.md)。

## 渲染器

`renderMode: 0`（Canvas）与 `renderMode: 1`（WebGL）均受支持，并由冒烟测试覆盖。
