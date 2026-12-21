# GUI Controls

The legacy `extensions/gui` controls are available on the `u` namespace, not through a `gui` object. There is no `cc.gui` export in ucoco.

## Available controls

- `Control`, `ControlButton`, `ControlColourPicker`.
- `ScrollView`, `TableView`.
- `Scale9Sprite` and related helpers.

## Example

```js
import { u } from 'ucoco'
const { ScrollView, size } = u

const scroll = new ScrollView()
scroll.setViewSize(size(300, 200))
scroll.setDirection(ScrollView.DIRECTION_VERTICAL)
```

## Status

These classes are kept because they can be created and driven entirely in code. They are legacy controls; new code should generally prefer [uUI widgets](./uUI.md).
