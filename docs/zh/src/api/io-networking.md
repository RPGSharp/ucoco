# Socket.IO 网络

`io` 基于 `socket.io-client@4`。vendored 的 Socket.IO 2.x 脚本已移除。

## 示例

```js
import { u } from 'ucoco'
const { io } = u

const socket = io('https://example.com')

socket.on('connect', () => {
  socket.emit('join', { room: 'lobby' })
})

socket.on('disconnect', () => {
  // 在游戏逻辑中处理重连
})
```

## 协议兼容性

Socket.IO v4 与 v2 不兼容。服务端必须支持 v4 / Engine.IO protocol 5。若现有后端仍使用 v2，需升级服务端或单独保留旧客户端。

## 打包

`socket.io-client` 在 `package.json` 中声明，并打进 `dist/ucoco.js`。协议文本位于 `licenses/LICENSE_socket.io-client.txt`。
