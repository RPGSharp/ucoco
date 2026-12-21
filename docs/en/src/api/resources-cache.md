# Resources and Cache

`loader` loads images, plist sprite sheets, audio and other browser resources. The classic caches remain available for code-created assets.

## Caches

- `textureCache`: textures loaded from images or canvases.
- `spriteFrameCache`: sprite frames from plist atlases.
- `animationCache`: named animation clips.
- `audioEngine`: music and effects.

## Example

```js
import { u } from 'ucoco'
const { loader, spriteFrameCache, Sprite } = u

loader.load('config.json')
spriteFrameCache.addSpriteFrames('atlas.plist')
const frame = spriteFrameCache.getSpriteFrame('hero_idle_0.png')
const sprite = new Sprite(frame)
```

## Removed loaders

Editor-export loaders for Cocos Builder, Cocos Studio JSON/timeline and GAF are removed. Runtime classes that consume data created in code remain; see [uStudio Runtime](./uStudio-runtime.md).
