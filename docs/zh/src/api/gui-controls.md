# GUI 控件

旧 `extensions/gui` 控件直接暴露在 `cc` 命名空间上，并不存在 `cc.gui` 对象。ucoco 中没有 `cc.gui` 导出。

## 可用控件

- `cc.Control`、`cc.ControlButton`、`cc.ControlColourPicker`。
- `cc.ScrollView`、`cc.TableView`。
- `cc.Scale9Sprite` 及相关辅助类。

## 示例

```js
const scroll = new cc.ScrollView()
scroll.setViewSize(cc.size(300, 200))
scroll.setDirection(cc.ScrollView.DIRECTION_VERTICAL)
```

## 状态

这些类因为可以完全通过代码创建和驱动而被保留。它们属于遗留控件，新代码通常应优先使用 `ccui` 控件。
