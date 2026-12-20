# 对象池

`cc.pool` 是用于复用节点和其他短生命周期对象的小型对象池，通过 `cc.pool` 暴露，不依赖任何编辑器格式。

## 示例

```js
const bullet = cc.pool.get(Bullet) || new Bullet()
bullet.reset()
layer.addChild(bullet)

// 之后
bullet.removeFromParent()
cc.pool.put(bullet)
```

## API

- `put(obj)`：把对象放回池中。
- `get(...args)`：从池中取对象，或创建一个新对象。
- `purge()`：清空缓存对象。

## 注意

放回池中的对象在复用前应重置。仍持有事件监听或物理 fixture 的对象，除非显式释放这些资源，否则不应入池。
