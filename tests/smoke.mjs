import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'

const root = path.resolve(import.meta.dir, '..')
const dist = path.join(root, 'dist')

const bootScript = `
<script>
window.__boot = function (mod, renderMode) {
  if (!mod.u.planck) throw new Error('planck export missing');
  if (!mod.u.io) throw new Error('io export missing');
  if (!mod.u.unzipBase64AsArray) throw new Error('unzipBase64AsArray export missing');
  if (mod.gaf !== undefined) throw new Error('legacy gaf bridge should be removed');
  // u.use() 插件注册：链式、幂等、UI/Studio 命名空间挂载。
  if (typeof mod.use !== 'function') throw new Error('use() export missing');
  var installCount = 0;
  var probe = { install: function (host) { installCount++; host.__probeInstalled = true; } };
  var chained = mod.use(probe).use(probe);
  if (installCount !== 1 || !mod.u.__probeInstalled || chained !== mod.u) {
    throw new Error('u.use() idempotence/chain failed: ' + installCount);
  }
  mod.use(mod.u.uUI).use(mod.u.uStudio);
  if (!mod.u.UI || !mod.u.Studio) throw new Error('u.use() UI/Studio mount failed');
  var unzipped = mod.u.unzipBase64AsArray('H4sIAAAAAAAAA2NkYmZhZWPnAADFiMo/CAAAAA==', 4);
  if (unzipped.length !== 2 || unzipped[0] !== 0x04030201 || unzipped[1] !== 0x08070605) {
    throw new Error('pako decompression failed in browser: ' + unzipped);
  }
  document.body.setAttribute('data-compression-smoke', 'ok');
  mod.game.config = {
    id: 'gameCanvas',
    width: 800,
    height: 480,
    modules: ['cocos2d'],
    renderMode: renderMode,
    showFPS: true,
    debugMode: 0,
    frameRate: 60
  };
  document.body.setAttribute('data-engine-version', mod.u.ENGINE_VERSION);
  mod.game.onStart = function () {
    var scene = new mod.Scene();
    var layer = new mod.u.LayerColor(mod.u.color(40, 40, 40, 255));
    scene.addChild(layer);

    var world = new mod.u.planck.World({ gravity: mod.u.planck.Vec2(0, -10) });
    var body = world.createDynamicBody(mod.u.planck.Vec2(0, 0));
    body.createFixture(new mod.u.planck.Polygon([
      mod.u.planck.Vec2(0, 0),
      mod.u.planck.Vec2(1, 0),
      mod.u.planck.Vec2(0, 1)
    ]), { density: 1, friction: 0.3 });

    var sprite = new mod.u.PhysicsSprite();
    sprite.setBody(body);

    var debugNode = new mod.u.PhysicsDebugNode(world);
    layer.addChild(debugNode);

    var detector = mod.u.uStudio.ColliderDetector.create();
    detector.addContourData({
      vertexList: [
        { x: 0, y: 0 },
        { x: 32, y: 0 },
        { x: 32, y: 32 },
        { x: 0, y: 32 }
      ]
    });
    detector.setBody(body);
    detector.setActive(true);
    detector.updateTransform({ a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 });

    world.step(1 / 60);
    document.body.setAttribute('data-physics-smoke', 'ok');

    var widget = new mod.u.uUI.Widget();
    widget.setContentSize(mod.size(10, 10));
    var button = new mod.u.uUI.Button();
    button.setTitleText('ok');
    layer.addChild(widget);
    widget.addChild(button);
    document.body.setAttribute('data-ui-smoke', 'ok');

    mod.director.runScene(scene);
  };
  mod.game.run();
};
</script>
`

function page(renderMode) {
    return `<!doctype html><html><head><meta charset="utf-8"><title>smoke</title></head><body>
<canvas id="gameCanvas" width="800" height="480"></canvas>
${bootScript}
<script type="module">
import * as mod from '/dist/ucoco.js';
window.__boot(mod, ${renderMode});
</script>
</body></html>`
}

// global（IIFE）单脚本页面：不依赖 ESM import，直接读取 window.u。
const globalPage = `<!doctype html><html><head><meta charset="utf-8"><title>smoke-global</title></head><body>
<canvas id="gameCanvas" width="800" height="480"></canvas>
<script src="/dist/ucoco.global.js"></script>
<script>
(function () {
  var u = window.u;
  if (!u) throw new Error('window.u missing');
  if (typeof u.use !== 'function') throw new Error('u.use missing');
  if (!u.game || !u.Scene || !u.uUI || !u.uStudio) throw new Error('global exports missing');
  if (!u.uUI.Widget || !u.uUI.Button) throw new Error('global UUI incomplete');
  if (!u.uStudio.Armature) throw new Error('global UStudio incomplete');
  if (typeof u.Scene !== 'function' || typeof u.Node !== 'function') throw new Error('global core classes missing');
  // Deep init: constructing a Scene before game.run() must not throw and must
  // expose a valid (zero) contentSize (getWinSize null guard).
  var earlyScene = new u.Scene();
  var cs = earlyScene.getContentSize();
  if (!cs || typeof cs.width !== 'number' || typeof cs.height !== 'number') {
    throw new Error('global early Scene contentSize invalid');
  }
  // Plugin failure rollback: a throwing install must not be marked installed.
  var attempts = 0;
  var flaky = { install: function () { attempts++; if (attempts === 1) throw new Error('boom'); } };
  try { u.use(flaky); } catch (e) { /* expected on first attempt */ }
  u.use(flaky);
  if (attempts !== 2) throw new Error('global plugin retry after failure failed: ' + attempts);
  document.body.setAttribute('data-global-smoke', 'ok');
  document.body.setAttribute('data-engine-version', u.ENGINE_VERSION);
})();
</script>
</body></html>`

const pages = {
    '/esm-canvas.html': page(0),
    '/esm-webgl.html': page(1),
    '/global.html': globalPage,
}

const server = http.createServer((req, res) => {
    const url = req.url || '/'
    if (pages[url]) {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
        res.end(pages[url])
        return
    }
    // 单入口构建：浏览器只需 ucoco.js 与 ucoco.global.js，无共享 chunk。
    if (url.startsWith('/dist/') && url.endsWith('.js')) {
        const name = path.basename(url)
        const file = path.join(dist, name)
        if (name !== path.basename(file) || !fs.existsSync(file)) {
            res.writeHead(404)
            res.end('missing ' + name)
            return
        }
        res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' })
        res.end(fs.readFileSync(file))
        return
    }
    res.writeHead(404)
    res.end('not found')
})

function stderrTail(text) {
    return text.split('\n').slice(-15).join('\n')
}

function runChrome(url) {
    return new Promise((resolve, reject) => {
        const child = spawn('google-chrome', [
            '--headless=new',
            '--no-sandbox',
            '--disable-gpu',
            '--disable-dev-shm-usage',
            '--virtual-time-budget=15000',
            '--enable-logging=stderr',
            '--v=0',
            '--dump-dom',
            url,
        ], { stdio: ['ignore', 'pipe', 'pipe'] })

        let stdout = ''
        let stderr = ''
        child.stdout.on('data', (chunk) => { stdout += chunk })
        child.stderr.on('data', (chunk) => { stderr += chunk })
        const timer = setTimeout(() => child.kill('SIGKILL'), 60000)
        child.on('error', (error) => {
            clearTimeout(timer)
            reject(error)
        })
        child.on('close', (code) => {
            clearTimeout(timer)
            resolve({ code, stdout, stderr })
        })
    })
}

async function main() {
    for (const target of ['esm-canvas', 'esm-webgl']) {
        const result = await runChrome(`http://127.0.0.1:${server.address().port}/${target}.html`)
        const dump = result.stdout + result.stderr
        const problems = dump.match(/Uncaught|TypeError|ReferenceError|SyntaxError|Failed to load module script/gi) || []

        if (result.code !== 0) throw new Error(`[${target}] Chrome exited with ${result.code}`)
        if (!result.stdout.includes('id="gameCanvas"')) throw new Error(`[${target}] canvas missing`)
        if (!result.stdout.includes('data-engine-version="ucoco v0.0.1"')) {
            const version = result.stdout.match(/data-engine-version="([^"]*)"/)
            console.error(`[${target}] version attr:`, version ? version[1] : 'none')
            console.error(`[${target}] stderr tail:`, stderrTail(result.stderr))
            throw new Error(`[${target}] engine version missing`)
        }
        if (!result.stdout.includes('data-physics-smoke="ok"')) {
            console.error(`[${target}] stderr tail:`, stderrTail(result.stderr))
            throw new Error(`[${target}] physics smoke missing`)
        }
        if (!result.stdout.includes('data-compression-smoke="ok"')) {
            console.error(`[${target}] stderr tail:`, stderrTail(result.stderr))
            throw new Error(`[${target}] compression smoke missing`)
        }
        if (!result.stdout.includes('data-ui-smoke="ok"')) {
            console.error(`[${target}] stderr tail:`, stderrTail(result.stderr))
            throw new Error(`[${target}] UI smoke missing`)
        }
        if (problems.length) {
            console.error(`[${target}] stderr tail:`, stderrTail(result.stderr))
            throw new Error(`[${target}] JS errors: ${problems.join(', ')}`)
        }

        console.log(`[${target}] smoke passed`)
    }

    // global IIFE 单脚本验证。
    {
        const target = 'global'
        const result = await runChrome(`http://127.0.0.1:${server.address().port}/global.html`)
        const dump = result.stdout + result.stderr
        const problems = dump.match(/Uncaught|TypeError|ReferenceError|SyntaxError/gi) || []
        if (result.code !== 0) throw new Error(`[${target}] Chrome exited with ${result.code}`)
        if (!result.stdout.includes('data-global-smoke="ok"')) {
            console.error(`[${target}] stderr tail:`, stderrTail(result.stderr))
            throw new Error(`[${target}] global smoke missing`)
        }
        if (problems.length) {
            console.error(`[${target}] stderr tail:`, stderrTail(result.stderr))
            throw new Error(`[${target}] JS errors: ${problems.join(', ')}`)
        }
        console.log(`[${target}] smoke passed`)
    }
}

server.listen(0, '127.0.0.1', async () => {
    try {
        await main()
        server.close(() => process.exit(0))
    } catch (error) {
        console.error(error)
        server.close(() => process.exit(1))
    }
})
