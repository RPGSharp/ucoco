# uUI Widgets

The `uUI` export from `ucoco` contains the widget runtime used by Cocos GUI layouts. Widgets can be constructed directly in code; the Cocos Studio UI parser is no longer available.

```js
import { u, use } from 'ucoco'
use(u.uUI)
```

## Common widgets

- `uUI.Widget`: base widget class.
- `uUI.Layout`, `uUI.Button`, `uUI.ImageView`, `uUI.Text`, `uUI.TextField`.
- `uUI.ScrollView`, `uUI.ListView`, `uUI.PageView`.
- `uUI.Slider`, `uUI.CheckBox`, `uUI.LoadingBar`, `uUI.RichText`.
- `uUI.VideoPlayer`, `uUI.WebView`.

## Example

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

## Layout managers

Layout managers and percent-based positioning remain available for responsive UI. Use `Widget#setEnabled`, `setPositionPercent` and layout parameters as in the original API.
