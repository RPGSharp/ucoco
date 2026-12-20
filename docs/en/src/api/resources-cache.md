# Resources and Cache

`cc.loader` loads images, plist sprite sheets, audio and other browser resources. The classic caches remain available for code-created assets.

## Caches

- `cc.textureCache`: textures loaded from images or canvases.
- `cc.spriteFrameCache`: sprite frames from plist atlases.
- `cc.animationCache`: named animation clips.
- `cc.audioEngine`: music and effects.

## Example

```js
cc.spriteFrameCache.addSpriteFrames('atlas.plist')
const frame = cc.spriteFrameCache.getSpriteFrame('hero_idle_0.png')
const sprite = new cc.Sprite(frame)
```

## Removed loaders

Editor-export loaders for Cocos Builder, Cocos Studio JSON/timeline and GAF are removed. Runtime classes that consume data created in code remain; see [Cocos Studio Runtime](./ccs-runtime.md).
