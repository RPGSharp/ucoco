# Events and Input

The event manager provides touch, mouse and keyboard dispatch. Nodes can register listeners through the familiar Cocos APIs.

## Common listeners

- `eventManager.addListener({ event: EventListener.TOUCH_ONE_BY_ONE, ... }, node)`.
- `EventListener.KEYBOARD` for keyboard input.
- `EventListener.MOUSE` for mouse input.
- `node.on` / `node.off` for custom events on nodes that support them.

## Keyboard example

```js
import { u } from 'ucoco'
const { eventManager, EventListener, KEY } = u

eventManager.addListener({
  event: EventListener.KEYBOARD,
  onKeyPressed(code, event) {
    if (code === KEY.space) jump()
  },
}, layer)
```

## Scope

Only browser input paths are kept. Native/JSB input APIs and platform-specific event bridges were removed with the native layer.
