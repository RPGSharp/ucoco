# 开源协议

ucoco 使用 MIT 协议。根目录 `LICENSE` 包含项目协议文本，并保留上游 cocos2d-html5 的版权声明。

第三方协议文本保存在 `licenses/`：

- `LICENSE_cocos2d-html5.txt`
- `LICENSE_cocos2d-x.txt`
- `LICENSE_pako.txt`（MIT AND Zlib）
- `LICENSE_planck.txt`
- `LICENSE_socket.io-client.txt`

`pako`、`planck` 与 `socket.io-client` 声明在 `package.json` 中，被打包进 `dist/ucoco.js`，并在压缩、物理与网络 API 章节中说明。vendored 的 zlib.js 代码及其 `Zlib` 导出已移除。
