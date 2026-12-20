import cc, { Class, director, game, loader, planck, sys, view } from 'ucoco'
import type { Cc, Point, Rect } from 'ucoco'

const point: Point = cc.p(1, 2)
const rect: Rect = cc.rect(0, 0, 10, 10)

const node = new cc.Node()
node.addChild(new cc.Sprite())
node.setPosition(point)

cc.game.config.width = 800
game.run()
director.setDisplayStats(false)
loader.load('config.json')
sys.garbageCollect()
view.showStats = true

const CustomClass = Class.extend({ value: 1 })
new CustomClass()

const world = new planck.World({ gravity: planck.Vec2(0, -10) })
const body = world.createDynamicBody(planck.Vec2(0, 0))
body.createFixture(planck.Polygon([
  planck.Vec2(0, 0),
  planck.Vec2(1, 0),
  planck.Vec2(0, 1),
]))

const socket = cc.io('http://localhost:3000')
socket.on('connect', () => undefined)

const armature = new cc.ccs.Armature()
const widget = new cc.ccui.Widget()
const sprite = new cc.PhysicsSprite()
sprite.setBody(body)

const detector = cc.ccs.ColliderDetector.create()
detector.setBody(body)
detector.setActive(true)

void [rect, armature, widget]
