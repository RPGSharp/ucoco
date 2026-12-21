// Consumer-side type fixture: validates declarations generated from TS sources and exposed via package exports.
// Only the example named exports are imported directly; the complete API stays on `u`.
import { u, use, Class, director, game } from 'ucoco'

const point = u.p(1, 2)
const rect = u.rect(0, 0, 10, 10)

const node = new u.Node()
node.addChild(new u.Sprite())
node.setPosition(point)

u.game.config.width = 800
game.run()
director.setDisplayStats(false)
u.loader.load('config.json')
u.sys.garbageCollect()
u.view.showStats = true

const CustomClass = Class.extend({ value: 1 })
new CustomClass()

// Optional modules are reached through the pre-populated u namespace.
const world = new u.planck.World({ gravity: u.planck.Vec2(0, -10) })
const body = world.createDynamicBody(u.planck.Vec2(0, 0))
body.createFixture(u.planck.Polygon([
  u.planck.Vec2(0, 0),
  u.planck.Vec2(1, 0),
  u.planck.Vec2(0, 1),
]))

const socket = u.io('http://localhost:3000')
socket.on('connect', () => undefined)

const widget = new u.uUI.Widget()
const button = new u.uUI.Button()
button.setTitleText('ok')
widget.addChild(button)

const armature = new u.uStudio.Armature()
const detector = u.uStudio.ColliderDetector.create()
detector.setBody(body)
detector.setActive(true)

const sprite = new u.PhysicsSprite()
sprite.setBody(body)
const debugNode = new u.PhysicsDebugNode(body, world)

// u.use() plugin registration: named import, direct typed chaining on `u`, and idempotence.
const installed: typeof u = use({ install(host: any) { host.__installed = true } })
const chained: typeof u = u.use({ install(host: any) { host.__chained = true } })
chained.use(u.uUI).use(u.uStudio)
void [rect, armature, widget, debugNode, sprite, installed]
