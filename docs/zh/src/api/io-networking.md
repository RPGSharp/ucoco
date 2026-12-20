# Socket.IO 网络

`cc.io` 底层使用 `socket.io-client@4`。vendored 的 Socket.IO 2.x 脚本已移除。

## 示例

```js
const socket = cc.io('https://example.com')

socket.on('connect', () => {
  socket.emit('join', { room: 'lobby' })
})

socket.on('disconnect', () => {
  // 在游戏逻辑中处理重连
})
```

## 协议兼容

Socket.IO v4 与 v2 的线协议不兼容。服务端必须支持 v4 / Engine.IO protocol 5。如果现有后端仍使用 v2，请升级服务端或单独保留旧客户端。

## 打包

`socket.io-client` 声明在 `package.json` 中，并被打包进 `dist/ucoco.js`。协议文本位于 `licenses/LICENSE_socket.io-client.txt`。
