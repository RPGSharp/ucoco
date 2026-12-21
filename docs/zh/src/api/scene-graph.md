# 场景图

场景图沿用熟悉的 Cocos 层级结构：`Scene` 包含 `Layer`，层再包含 `Node`、`Sprite`、`Label`、菜单、粒子及其他显示对象。

## 创建场景

```js
import { u } from 'ucoco'
const { Scene, LayerColor, Sprite, color, p, director } = u

const scene = new Scene()
const layer = new LayerColor(color(30, 30, 30, 255))
scene.addChild(layer)

const sprite = new Sprite()
sprite.setPosition(p(100, 100))
layer.addChild(sprite)

director.runScene(scene)
```

## 节点操作

常用节点操作包括 `addChild`、`removeChild`、`removeFromParent`、`setPosition`、`setContentSize`、`getBoundingBox`、`scheduleUpdate` 与 `unscheduleUpdate`。

节点变换仍以点（point）为单位，物理刚体使用米（metre）；换算细节见[Planck 物理](./planck-physics.md)。

## 渲染器

`renderMode: 0`（Canvas）与 `renderMode: 1`（WebGL）均受支持，并由冒烟测试覆盖。
