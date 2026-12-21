# GUI 控件

旧 `extensions/gui` 控件通过 `u` 命名空间提供，而非通过 `gui` 对象。ucoco 中不存在 `cc.gui` 导出。

## 可用控件

- `Control`、`ControlButton`、`ControlColourPicker`。
- `ScrollView`、`TableView`。
- `Scale9Sprite` 及相关辅助类。

## 示例

```js
import { u } from 'ucoco'
const { ScrollView, size } = u

const scroll = new ScrollView()
scroll.setViewSize(size(300, 200))
scroll.setDirection(ScrollView.DIRECTION_VERTICAL)
```

## 状态

这些类因可完全通过代码创建和驱动而保留。它们属于遗留控件；新代码通常应优先使用 [uUI 控件](./uUI.md)。
