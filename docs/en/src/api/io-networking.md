# Socket.IO Networking

`io` is backed by `socket.io-client@4`. The vendored Socket.IO 2.x script was removed.

## Example

```js
import { u } from 'ucoco'
const { io } = u

const socket = io('https://example.com')

socket.on('connect', () => {
  socket.emit('join', { room: 'lobby' })
})

socket.on('disconnect', () => {
  // handle reconnect in game logic
})
```

## Protocol compatibility

Socket.IO v4 is not wire-compatible with v2. The server must support the v4 / Engine.IO protocol 5. If an existing backend still speaks v2, either upgrade the server or keep a separate legacy client.

## Bundling

`socket.io-client` is declared in `package.json` and bundled into `dist/ucoco.js`. Its license text is in `licenses/LICENSE_socket.io-client.txt`.
