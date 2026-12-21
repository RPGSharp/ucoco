# 资源与缓存

`loader` 用于加载图片、plist 图集、音频及其他浏览器资源。经典缓存仍可用于以代码方式创建的资源。

## 缓存

- `textureCache`：从图片或 canvas 加载的纹理。
- `spriteFrameCache`：来自 plist 图集的精灵帧。
- `animationCache`：命名动画剪辑。
- `audioEngine`：音乐与音效。

## 示例

```js
import { u } from 'ucoco'
const { loader, spriteFrameCache, Sprite } = u

loader.load('config.json')
spriteFrameCache.addSpriteFrames('atlas.plist')
const frame = spriteFrameCache.getSpriteFrame('hero_idle_0.png')
const sprite = new Sprite(frame)
```

## 已移除的 loader

Cocos Builder、Cocos Studio JSON/timeline 与 GAF 的编辑器资源 loader 已移除。可从代码构造数据的运行时类仍然保留，见[uStudio 运行时](./uStudio-runtime.md)。
