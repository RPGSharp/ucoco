Cocos2d-html5
==================

[Cocos2d-html5][1] is a cross-platform 2D game engine written in JavaScript, based on [Cocos2d-X][2] and licensed under MIT.
It incorporates the same high level api as “Cocos2d JS-binding engine” and compatible with Cocos2d-X.
It currently supports canvas and WebGL renderer.

Build
------------------
This repository is organized as an ESM-first standalone JavaScript library, built with [tsdown](https://tsdown.dev/) and bun. The legacy `template/` game project has been removed; the build produces library files only. npm dependencies are inlined into the bundle, so `dist/ucoco.js` remains a self-contained ESM file.

```bash
bun install
bun run build      # generate dist/ucoco.js
bun test           # artifact and source checks
bun run smoke      # headless Chrome smoke test for Canvas and WebGL
bun run dev        # watch build
```

Artifacts:

- `dist/ucoco.js` — ESM library entry.

Source files under `cocos2d/` and `extensions/` are ESM modules with named exports. `src/cc.js` imports the full module graph, binds the legacy namespace onto `cc.xxx`, and is the single compatibility layer: after loading the ESM entry, `window.cc`, `globalThis.cc` and bare `cc` all refer to the same object. The recommended ESM usage is `import cc, { game, director } from 'ucoco'`.

Dependencies and compatibility:

- `socket.io-client@4` supplies `cc.io`; servers must speak the Socket.IO v4 protocol.
- `planck@1.x` replaces the vendored Box2D/Chipmunk physics backends and is exported as `cc.planck` and as a package-level `planck` export.
- Third-party license texts are kept in `licenses/`.
- Legacy editor-asset loaders have been removed: Cocos Builder `.ccb/.ccbi`, Cocos Studio JSON/timeline loading, and GAF `.gaf/.gac`.
- Runtime capabilities that can be created entirely in code remain available, including `ccs` armature/timeline/trigger, `ccui`, `gui`, `spine`, `editbox`, and physics sprites/debug nodes.

-------------

#### Cocos2d-html5 has evolved to [Cocos Creator][11], new generation of Cocos game engine with a full featured editor and content creation friendly workflow. It supports all major platforms allowing games to be quickly released for the web, iOS, Android, Windows, Mac, and various mini-game platforms. A pure JavaScript-developed engine runtime is available on the web and mini-game platforms for better performance and smaller packages. On other native platforms, C++ is used to implement the underlying framework, providing greater operational efficiency. The latest repository is maintained in here [Engine of Cocos Creator][9].

-------------

Cross Platform
-------------
   * Popular browsers:  Chrome 14+, Safari 5.0+, IE9+, Firefox 3.5+.
   * Mobile platforms: Mobile browsers,Facebook Instant Games and Mini Games.
   * Native App: Same piece of code can run on "Cocos2d JS-Binding Engine" without or with little modification.

Documentation
------------------
   * Website: [www.cocos2d-x.org][3]
   * Cocos Creator download: [Cocos Creator][10]

Contact us
------------------
   * Forum: [http://forum.cocos2d-x.org][5]
   * Twitter: [http://www.twitter.com/cocos2dhtml5][6]
   * Sina Microblog: [http://t.sina.com.cn/cocos2dhtml5][7]
   
[1]: http://www.cocos2d-x.org "Cocos2d-html5"
[2]: http://www.cocos2d-x.org "Cocos2d-X"
[3]: http://www.cocos2d-x.org "www.cocos2d-x.org"
[4]: http://www.cocos2d-x.org/wiki/Reference "API References"
[5]: http://forum.cocos2d-x.org "http://forum.cocos2d-x.org"
[6]: http://www.twitter.com/cocos2dhtml5 "http://www.twitter.com/cocos2dhtml5"
[7]: http://t.sina.com.cn/cocos2dhtml5 "http://t.sina.com.cn/cocos2dhtml5"
[9]: https://github.com/cocos-creator/engine
[10]: http://cocos2d-x.org/download
[11]: https://www.cocos.com/en/products#CocosCreator "https://www.cocos.com"
