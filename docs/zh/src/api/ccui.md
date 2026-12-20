# CCUI

`cc.ccui` 包含 Cocos GUI 布局使用的控件运行时。控件可以直接通过代码构造；Cocos Studio UI 解析器已不可用。

## 常用控件

- `ccui.Widget`：控件基类。
- `ccui.Layout`、`ccui.Button`、`ccui.ImageView`、`ccui.Text`、`ccui.TextField`。
- `ccui.ScrollView`、`ccui.ListView`、`ccui.PageView`。
- `ccui.Slider`、`ccui.CheckBox`、`ccui.LoadingBar`、`ccui.RichText`。
- `ccui.VideoPlayer`、`ccui.WebView`。

## 示例

```js
const root = new ccui.Layout()
root.setContentSize(cc.size(320, 200))

const button = new ccui.Button()
button.setTitleText('Start')
root.addChild(button)
```

## 布局管理

布局管理器与百分比定位仍然可用，可实现自适应 UI。用法与原 API 一致：`Widget#setEnabled`、`setPositionPercent` 以及布局参数。
