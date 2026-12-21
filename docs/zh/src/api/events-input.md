# 事件与输入

事件管理器提供触摸、鼠标与键盘分发。节点可通过熟悉的 Cocos API 注册监听器。

## 常用监听器

- `eventManager.addListener({ event: EventListener.TOUCH_ONE_BY_ONE, ... }, node)`。
- `EventListener.KEYBOARD` 用于键盘输入。
- `EventListener.MOUSE` 用于鼠标输入。
- `node.on` / `node.off` 用于支持该能力的节点上的自定义事件。

## 键盘示例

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

## 范围

仅保留浏览器输入路径。native/JSB 输入 API 与平台特定事件桥接已随 native 层一并移除。
