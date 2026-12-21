# EditBox

`EditBox` bridges a DOM input element into the Cocos scene graph. It remains available for browser-only text entry.

## Example

```js
import { u } from 'ucoco'
const { EditBox, size } = u

const editBox = new EditBox(size(240, 40), EditBox.NORMAL)
editBox.setPlaceholder('Name')
editBox.setMaxLength(20)
editBox.setText('ucoco')
layer.addChild(editBox)
```

## Delegate

Implement `EditBoxDelegate` to receive events such as text changed, editing did begin and editing did end.

## Scope

There is no native EditBox implementation. Only the Web/DOM path is kept.
