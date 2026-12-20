# API 参考概览

API 沿用原始 Cocos2d-html5 文档的命名空间分组：`cc`、`ccs`、`ccui`、`sp` 以及少量独立辅助对象。由于 native/JSB 支持已移除，本文档不包含 `jsb` 命名空间。

这些章节是经过整理的参考，不是对每个遗留符号页的机械搬运。重点放在可完全通过代码创建和驱动的 API。

## 包导出

```js
import cc, { game, view, director, loader, sys, Class, planck } from 'ucoco'
```

其他符号仍可通过 `cc` 属性访问，包括 `cc.ccs`、`cc.ccui`、`cc.sp`、`cc.io`、`cc.EditBox` 和 `cc.pool`。

## 类型

包的 `types` 字段指向 `@types/index.d.ts`。核心导出与常用命名空间成员有精确声明，长尾 `cc.*` 成员回退为 `any`。
