# 数学与工具

ucoco 保留场景图与动作系统使用的几何和数学辅助函数。

## 几何

- `cc.p(x, y)` 创建点。
- `cc.size(width, height)` 创建尺寸。
- `cc.rect(x, y, width, height)` 创建矩形。
- `cc.affineTransformMake(...)` 及相关辅助函数用于点与矩形变换。

## Kazmath

`cc.math` / `km*` 矩阵、向量与四元数辅助函数仍位于 `cc` 命名空间，可用于 3D 动作、网格特效与 shader 设置。

## 压缩

遗留运行时中的 zip/deflate 辅助函数仍保留，用于 PNG 与 TMX 解压。vendored zlib 协议文本保留在 `licenses/`。
