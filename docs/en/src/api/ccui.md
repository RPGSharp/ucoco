# CCUI

`cc.ccui` contains the widget runtime used by Cocos GUI layouts. Widgets can be constructed directly in code; the Cocos Studio UI parser is no longer available.

## Common widgets

- `ccui.Widget`: base widget class.
- `ccui.Layout`, `ccui.Button`, `ccui.ImageView`, `ccui.Text`, `ccui.TextField`.
- `ccui.ScrollView`, `ccui.ListView`, `ccui.PageView`.
- `ccui.Slider`, `ccui.CheckBox`, `ccui.LoadingBar`, `ccui.RichText`.
- `ccui.VideoPlayer`, `ccui.WebView`.

## Example

```js
const root = new ccui.Layout()
root.setContentSize(cc.size(320, 200))

const button = new ccui.Button()
button.setTitleText('Start')
root.addChild(button)
```

## Layout managers

Layout managers and percent-based positioning remain available for responsive UI. Use `Widget#setEnabled`, `setPositionPercent` and layout parameters as in the original API.
