# cc 核心

`cc` 既是默认导出，也是兼容命名空间。它由 `src/cc.js` 通过导入整个 ESM 模块图，并把每个符号绑定到 `cc.xxx` 而生成。

## 应用生命周期

- `cc.game` / 包导出 `game`：配置与生命周期入口（`config`、`onStart`、`run`、`pause`、`resume`、`end`）。
- `cc.director` / 包导出 `director`：场景控制（`runScene`、`getRunningScene`、`setDisplayStats`）。
- `cc.view` / 包导出 `view`：画布与设计分辨率设置。
- `cc.loader` / 包导出 `loader`：资源加载。
- `cc.sys` / 包导出 `sys`：平台信息与 Web-only 兼容桩。

## `Class`

`Class` 是经典的 Cocos 类工厂，同时也是包级导出：

```js
const Player = Class.extend({
  ctor() { this.hp = 100 },
  hit(amount) { this.hp -= amount },
})
```

## 常用辅助函数

`cc.p`、`cc.size`、`cc.rect`、`cc.color` 和 `cc.blendFunc` 用于构造几何与渲染值。`cc.ENGINE_VERSION` 返回冒烟测试使用的引擎版本。

## 长尾成员

兼容对象暴露约一千个 getter。它们运行时可用，但只有常用子集具备强类型。存在包级导出时，优先使用包级导出。
