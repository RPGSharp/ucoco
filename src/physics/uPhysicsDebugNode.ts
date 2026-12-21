import * as planck from 'planck'
import { p } from '../core/cocoa/uGeometry.js'
export let __convertVerts: any
export let ColorForBody: any
export let DrawShape: any
export let DrawConstraint: any
export let CONSTRAINT_COLOR: any
export let PhysicsDebugNode: any
export let eachShape: any
export let eachConstraint: any
import { lerp } from '../core/platform/uMacro.js'
import { log } from '../components/uDebugger.js'
import { DrawNode } from '../shape-nodes/uDrawNode.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { color } from '../core/platform/uTypes.js'

var PTM_RATIO = 32

function toPoint(worldPoint: any) {
    return p(worldPoint.x * PTM_RATIO, worldPoint.y * PTM_RATIO)
}

__convertVerts = function (verts: any) {
    var ret: any = [];
    for (var i = 0; i < verts.length / 2; i++) {
        ret[i] = {x: verts[i * 2], y: verts[i * 2 + 1]};
    }
    return ret;
};

ColorForBody = function (body: any) {
    if (body.isStatic() || !body.isAwake()) {
        return color(128, 128, 128, 128);
    }
    return color(255, 0, 0, 128);
};

DrawShape = function (this: any, shape: any, renderer: any, body: any) {
    body = body || shape.m_body;
    if (!body) {
        log("DrawShape(): missing body");
        return;
    }
    var shapeColor = ColorForBody(body);
    var type = shape.getType && shape.getType();
    var i: any, points: any, line: any;

    if (type === 'circle') {
        var center = toPoint(body.getWorldPoint(shape.m_p));
        var radius = Math.max(shape.m_radius * PTM_RATIO, 1.0);
        var axis = body.getWorldVector(planck.Vec2(1, 0));
        var end = p(center.x + axis.x * radius, center.y + axis.y * radius);
        this.drawDot(center, radius, shapeColor);
        this.drawSegment(center, end, 1.0, shapeColor);
    } else if (type === 'edge') {
        this.drawSegment(
            toPoint(body.getWorldPoint(shape.m_v1)),
            toPoint(body.getWorldPoint(shape.m_v2)),
            Math.max(shape.m_radius * PTM_RATIO, 2.0),
            shapeColor,
        );
    } else if (type === 'polygon') {
        line = color(shapeColor.r, shapeColor.g, shapeColor.b, lerp(shapeColor.a, 255, 0.5));
        points = [];
        for (i = 0; i < shape.m_count; i++) {
            points.push(toPoint(body.getWorldPoint(shape.m_vertices[i])));
        }
        this.drawPoly(points, shapeColor, 1.0, line);
    } else if (type === 'chain') {
        points = shape.m_vertices;
        for (i = 0; i < points.length - 1; i++) {
            this.drawSegment(
                toPoint(body.getWorldPoint(points[i])),
                toPoint(body.getWorldPoint(points[i + 1])),
                Math.max(shape.m_radius * PTM_RATIO, 2.0),
                shapeColor,
            );
        }
    } else {
        log("DrawShape(): Unsupported planck shape type " + type);
    }
};

DrawConstraint = function (this: any, constraint: any) {
    var bodyA = constraint.getBodyA && constraint.getBodyA();
    var bodyB = constraint.getBodyB && constraint.getBodyB();
    if (!bodyA || !bodyB) return;
    var type = constraint.getType && constraint.getType();
    var anchorA = constraint.m_localAnchorA;
    var anchorB = constraint.m_localAnchorB;
    var a: any, b: any;

    if (type === 'distance-joint' || type === 'revolute-joint' || type === 'prismatic-joint') {
        if (!anchorA || !anchorB) return;
        a = toPoint(bodyA.getWorldPoint(anchorA));
        b = toPoint(bodyB.getWorldPoint(anchorB));
        this.drawDot(a, 3.0, CONSTRAINT_COLOR);
        this.drawDot(b, 3.0, CONSTRAINT_COLOR);
        this.drawSegment(a, b, 1.0, CONSTRAINT_COLOR);
    }
    // Groove and spring joints have no direct planck equivalent; they are not drawn.
};

CONSTRAINT_COLOR = color(0, 255, 0, 128);

eachShape = function (world: any, fn: any) {
    if (!world || !fn) return;
    for (var body = world.getBodyList(); body; body = body.getNext()) {
        for (var fixture = body.getFixtureList(); fixture; fixture = fixture.getNext()) {
            fn(fixture.getShape(), null, body);
        }
    }
};

eachConstraint = function (world: any, fn: any) {
    if (!world || !fn) return;
    for (var joint = world.getJointList(); joint; joint = joint.getNext()) {
        fn(joint);
    }
};

PhysicsDebugNode = DrawNode.extend({
    _space: null,
    _className: "PhysicsDebugNode",

    ctor: function (space: any) {
        DrawNode.prototype.ctor.call(this);
        this._space = space;
    },

    getSpace: function () {
        return this._space;
    },

    setSpace: function (space: any) {
        this._space = space;
    },

    draw: function (context: any) {
        if (!this._space) return;
        eachShape(this._space, DrawShape.bind(this));
        eachConstraint(this._space, DrawConstraint.bind(this));
        DrawNode.prototype.draw.call(this);
        this.clear();
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_CANVAS)
            return new PhysicsDebugNode.CanvasRenderCmd(this);
        return new PhysicsDebugNode.WebGLRenderCmd(this);
    }
});

PhysicsDebugNode.create = function (space: any) {
    return new PhysicsDebugNode(space);
};
