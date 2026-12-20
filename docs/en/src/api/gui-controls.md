# GUI Controls

The legacy `extensions/gui` controls are exposed directly on the `cc` namespace rather than through a `cc.gui` object. There is no `cc.gui` export in ucoco.

## Available controls

- `cc.Control`, `cc.ControlButton`, `cc.ControlColourPicker`.
- `cc.ScrollView`, `cc.TableView`.
- `cc.Scale9Sprite` and related helpers.

## Example

```js
const scroll = new cc.ScrollView()
scroll.setViewSize(cc.size(300, 200))
scroll.setDirection(cc.ScrollView.DIRECTION_VERTICAL)
```

## Status

These classes are kept because they can be created and driven entirely in code. They are legacy controls; new code should generally prefer `ccui` widgets.
