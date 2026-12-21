# 对象池

`u.pool` 是一个用于复用节点及其他短生命周期对象的小型对象池，不依赖任何编辑器格式。

## 示例

```js
import { u } from 'ucoco'
const { pool } = u

const bullet = pool.get(Bullet) || new Bullet()
bullet.reset()
layer.addChild(bullet)

// 稍后
bullet.removeFromParent()
pool.put(bullet)
```

## API

- `put(obj)`：把对象归还池中。
- `get(...args)`：从池中取出对象，或新建一个。
- `purge()`：清空缓存对象。

## 注意事项

归还池中的对象在复用前应重置。若对象仍持有活跃的事件监听器或物理 fixture，除非显式释放这些资源，否则不要放入池中。
