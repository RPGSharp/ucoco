# u 核心

完整 API 均可通过 `u` 对象访问，它是把完整符号集合聚合起来的具名导出；它既不是全局对象，也不是默认导出。`src/ucoco.ts` 导出一小组具名导出作为示例，可按应用需要增删。

```js
import { u } from 'ucoco'
const { game, director, view, loader, sys, Class, p, size, rect, color } = u
```

## 应用生命周期

- `game`：配置与生命周期入口（`config`、`onStart`、`run`、`pause`、`resume`、`end`）。
- `director`：场景控制（`runScene`、`getRunningScene`、`setDisplayStats`）。
- `view`：画布与设计分辨率设置。
- `loader`：资源加载。
- `sys`：平台信息与 Web-only 兼容桩。

## `Class`

`Class` 是经典的 Cocos 类工厂，同时也是包级导出：

```js
const Player = Class.extend({
  ctor() { this.hp = 100 },
  hit(amount) { this.hp -= amount },
})
```

## 常用辅助函数

`p`、`size`、`rect` 和 `color` 用于构造几何与渲染值。`ENGINE_VERSION` 返回引擎版本（`ucoco v0.0.1`）。

## 长尾成员

`u` 命名空间对象暴露约一千个 getter，运行时均可用。若希望直接导入某个符号并获得严格类型检查，可在 `src/ucoco.ts` 中为其添加包级具名导出。
