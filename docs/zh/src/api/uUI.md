# uUI 控件

来自 `ucoco` 的 `uUI` 导出包含 Cocos GUI 布局所用的控件运行时。控件可直接在代码中构造；Cocos Studio UI 解析器已不可用。

```js
import { u, use } from 'ucoco'
use(u.uUI)
```

## 常用控件

- `uUI.Widget`：基础控件类。
- `uUI.Layout`、`uUI.Button`、`uUI.ImageView`、`uUI.Text`、`uUI.TextField`。
- `uUI.ScrollView`、`uUI.ListView`、`uUI.PageView`。
- `uUI.Slider`、`uUI.CheckBox`、`uUI.LoadingBar`、`uUI.RichText`。
- `uUI.VideoPlayer`、`uUI.WebView`。

## 示例

```js
import { u, use } from 'ucoco'
use(u.uUI)
import { u } from 'ucoco'
const { size } = u

const root = new uUI.Layout()
root.setContentSize(size(320, 200))

const button = new uUI.Button()
button.setTitleText('Start')
root.addChild(button)
```

## 布局管理

布局管理器与百分比定位仍可用于响应式 UI。沿用原 API 中的 `Widget#setEnabled`、`setPositionPercent` 与布局参数。
