# Events and Input

The event manager provides touch, mouse and keyboard dispatch. Nodes can register listeners through the familiar Cocos APIs.

## Common listeners

- `cc.eventManager.addListener({ event: cc.EventListener.TOUCH_ONE_BY_ONE, ... }, node)`.
- `cc.EventListener.KEYBOARD` for keyboard input.
- `cc.EventListener.MOUSE` for mouse input.
- `node.on` / `node.off` for custom events on nodes that support them.

## Keyboard example

```js
cc.eventManager.addListener({
  event: cc.EventListener.KEYBOARD,
  onKeyPressed(code, event) {
    if (code === cc.KEY.space) jump()
  },
}, layer)
```

## Scope

Only browser input paths are kept. Native/JSB input APIs and platform-specific event bridges were removed with the native layer.
