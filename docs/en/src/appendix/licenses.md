# Licenses

ucoco is MIT licensed. The repository root `LICENSE` contains the project license text and preserves the upstream cocos2d-html5 copyright notice.

Third-party license texts are stored in `licenses/`:

- `LICENSE_cocos2d-html5.txt`
- `LICENSE_cocos2d-x.txt`
- `LICENSE_pako.txt` (MIT AND Zlib)
- `LICENSE_planck.txt`
- `LICENSE_socket.io-client.txt`

`pako`, `planck` and `socket.io-client` are declared in `package.json`, bundled into `dist/ucoco.js`, and documented in the API chapters for compression, physics and networking. The vendored zlib.js code and its `Zlib` export were removed.
