# 数学与工具

ucoco 保留场景图与动作系统使用的几何和数学辅助函数。这些模块的签名级参考由源码注释生成，见[自动生成的 API 参考](./generated/README.md)。

## 几何

建议通过工厂函数创建对象，而不是直接构造类：

- `p(x, y)` 创建点，`size(width, height)` 创建尺寸，`rect(x, y, width, height)` 创建矩形。
- `pointEqualToPoint`、`sizeEqualToSize`、`rectEqualToRect` 用于数值比较。
- `rectContainsRect`、`rectIntersectsRect`、`rectOverlapsRect`、`rectUnion`、`rectIntersection` 处理矩形关系。

见[生成的几何 API](./generated/geometry.md)与[生成的仿射变换 API](./generated/affine-transform.md)。

## Kazmath

`km*` 矩阵、向量与四元数辅助函数仍可用于 3D 动作、网格特效与 shader 设置。见[生成的数学 API](./generated/math.md)。

## 压缩

PNG 与 TMX 资源解压由 [pako](https://github.com/nodeca/pako) 提供，并打包进 ESM 产物。旧有的 `Codec` / `unzip*` 门面保持原签名；公开的 `Zlib` 导出已移除。见[生成的压缩 API](./generated/compression.md)与[协议附录](../appendix/licenses.md)。
