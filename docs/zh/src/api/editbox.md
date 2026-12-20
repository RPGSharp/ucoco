# EditBox

`cc.EditBox` 将 DOM 输入框桥接到 Cocos 场景图。它仍然可用，用于在浏览器中输入文本。

## 示例

```js
const editBox = new cc.EditBox(cc.size(240, 40), cc.EditBox.NORMAL)
editBox.setPlaceholder('Name')
editBox.setMaxLength(20)
editBox.setText('ucoco')
layer.addChild(editBox)
```

## 代理

实现 `cc.EditBoxDelegate` 可接收文本变化、开始编辑与结束编辑等事件。

## 范围

不再提供 native EditBox 实现，仅保留 Web/DOM 链路。
