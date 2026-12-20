import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'

const root = path.resolve(import.meta.dir, '..')
const dist = path.join(root, 'dist')

const bootScript = `
<script>
window.__boot = function (cc, renderMode) {
  if (!globalThis.cc || globalThis.cc !== cc) throw new Error('global cc bridge missing');
  if (!cc.planck) throw new Error('planck export missing');
  if (!cc.io) throw new Error('io export missing');
  if (cc.gaf !== undefined) throw new Error('legacy gaf bridge should be removed');
  cc.game.config = {
    id: 'gameCanvas',
    width: 800,
    height: 480,
    modules: ['cocos2d'],
    renderMode: renderMode,
    showFPS: true,
    debugMode: 0,
    frameRate: 60
  };
  document.body.setAttribute('data-engine-version', cc.ENGINE_VERSION);
  cc.game.onStart = function () {
    var scene = new cc.Scene();
    var layer = new cc.LayerColor(cc.color(40, 40, 40, 255));
    scene.addChild(layer);

    var world = new cc.planck.World({ gravity: cc.planck.Vec2(0, -10) });
    var body = world.createDynamicBody(cc.planck.Vec2(0, 0));
    body.createFixture(new cc.planck.Polygon([
      cc.planck.Vec2(0, 0),
      cc.planck.Vec2(1, 0),
      cc.planck.Vec2(0, 1)
    ]), { density: 1, friction: 0.3 });

    var sprite = new cc.PhysicsSprite();
    sprite.setBody(body);

    var debugNode = new cc.PhysicsDebugNode(world);
    layer.addChild(debugNode);

    var detector = cc.ccs.ColliderDetector.create();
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
    cc.director.runScene(scene);
  };
  cc.game.run();
};
</script>
`

function page(renderMode) {
    return `<!doctype html><html><head><meta charset="utf-8"><title>smoke</title></head><body>
<canvas id="gameCanvas" width="800" height="480"></canvas>
${bootScript}
<script type="module">
import cc from '/dist/ucoco.js';
window.__boot(cc, ${renderMode});
</script>
</body></html>`
}

const pages = {
    '/esm-canvas.html': page(0),
    '/esm-webgl.html': page(1),
}

const server = http.createServer((req, res) => {
    const url = req.url || '/'
    if (pages[url]) {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
        res.end(pages[url])
        return
    }
    if (url === '/dist/ucoco.js') {
        const file = path.join(dist, path.basename(url))
        if (!fs.existsSync(file)) {
            res.writeHead(404)
            res.end('missing ' + file)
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
        if (!result.stdout.includes('data-engine-version="Cocos2d-JS v3.17"')) {
            const version = result.stdout.match(/data-engine-version="([^"]*)"/)
            console.error(`[${target}] version attr:`, version ? version[1] : 'none')
            console.error(`[${target}] stderr tail:`, stderrTail(result.stderr))
            throw new Error(`[${target}] engine version missing`)
        }
        if (!result.stdout.includes('data-physics-smoke="ok"')) {
            console.error(`[${target}] stderr tail:`, stderrTail(result.stderr))
            throw new Error(`[${target}] physics smoke missing`)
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
