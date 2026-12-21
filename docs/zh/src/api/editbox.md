# EditBox

`EditBox` 将 DOM input 元素桥接到 Cocos 场景图中，仍可用于仅浏览器的文本输入。

## 示例

```js
import { u } from 'ucoco'
const { EditBox, size } = u

const editBox = new EditBox(size(240, 40), EditBox.NORMAL)
editBox.setPlaceholder('Name')
editBox.setMaxLength(20)
editBox.setText('ucoco')
layer.addChild(editBox)
```

## 代理

实现 `EditBoxDelegate` 可接收文本变化、编辑开始与编辑结束等事件。

## 范围

没有 native EditBox 实现，仅保留 Web/DOM 路径。
