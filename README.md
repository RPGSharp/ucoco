Cocos2d-html5
==================

[Cocos2d-html5][1] is a cross-platform 2D game engine written in JavaScript, based on [Cocos2d-X][2] and licensed under MIT.
It incorporates the same high level api as “Cocos2d JS-binding engine” and compatible with Cocos2d-X.
It currently supports canvas and WebGL renderer.

Build
------------------
This repository is organized as a standalone JavaScript library, built with [tsdown](https://tsdown.dev/) and bun. The legacy `template/` game project has been removed; the build produces library files only.

```bash
bun install
bun run build      # generate src/.generated/legacy-all.js and dist/ artifacts
bun test           # manifest and artifact checks
bun run smoke      # headless Chrome smoke test for both artifacts
bun run dev        # watch build
bun run check:manifest
```

Artifacts:

- `dist/index.js` — ESM library entry (primary target).
- `dist/ucoco.global.js` — IIFE compatibility build that exposes the global `cc`.

`tools/generate-tsdown-entry.js` concatenates the legacy files in `moduleConfig.json` dependency order and applies a small set of strict-mode compatibility rewrites (legacy `delete _p`, top-level `this` IIFEs, implicit globals). Source files under `cocos2d/`, `extensions/` and `external/` are not modified.

The old Ant + Closure Compiler scripts under `tools/` are kept for historical reference but are deprecated and no longer part of the supported build.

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
[8]: http://bower.io "http://bower.io"
[9]: https://github.com/cocos-creator/engine
[10]: http://cocos2d-x.org/download
[11]: https://www.cocos.com/en/products#CocosCreator "https://www.cocos.com"
