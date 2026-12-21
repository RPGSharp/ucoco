# Object Pool

`u.pool` is a small object pool for reusing nodes and other short-lived objects. It does not depend on any editor format.

## Example

```js
import { u } from 'ucoco'
const { pool } = u

const bullet = pool.get(Bullet) || new Bullet()
bullet.reset()
layer.addChild(bullet)

// Later
bullet.removeFromParent()
pool.put(bullet)
```

## API

- `put(obj)`: return an object to the pool.
- `get(...args)`: take an object from the pool or create one.
- `purge()`: clear cached objects.

## Notes

Objects returned to the pool should be reset before reuse. Do not pool objects that still hold active event listeners or physics fixtures unless those resources are released explicitly.
