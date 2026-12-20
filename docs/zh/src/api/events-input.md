# 事件与输入

事件管理器提供触摸、鼠标与键盘分发。节点可通过经典 Cocos API 注册监听器。

## 常用监听器

- `cc.eventManager.addListener({ event: cc.EventListener.TOUCH_ONE_BY_ONE, ... }, node)`。
- `cc.EventListener.KEYBOARD` 用于键盘输入。
- `cc.EventListener.MOUSE` 用于鼠标输入。
- 支持自定义事件的节点可使用 `node.on` / `node.off`。

## 键盘示例

```js
cc.eventManager.addListener({
  event: cc.EventListener.KEYBOARD,
  onKeyPressed(code, event) {
    if (code === cc.KEY.space) jump()
  },
}, layer)
```

## 范围

仅保留浏览器输入链路。native/JSB 输入 API 与平台事件桥接已随 native 层一起移除。
