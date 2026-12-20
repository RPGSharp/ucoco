import * as planck from 'planck'
import { p } from '../core/cocoa/CCGeometry.js'
export let __convertVerts
export let ColorForBody
export let DrawShape
export let DrawConstraint
export let CONSTRAINT_COLOR
export let PhysicsDebugNode
export let eachShape
export let eachConstraint
import { lerp } from '../core/platform/CCMacro.js'
import { log } from '../../CCDebugger.js'
import { DrawNode } from '../shape-nodes/CCDrawNode.js'
import { _renderType } from '../../CCBoot.js'
import { game } from '../../CCBoot.js'
import { color } from '../core/platform/CCTypes.js'

var PTM_RATIO = 32

function toPoint(worldPoint) {
    return p(worldPoint.x * PTM_RATIO, worldPoint.y * PTM_RATIO)
}

__convertVerts = function (verts) {
    var ret = [];
    for (var i = 0; i < verts.length / 2; i++) {
        ret[i] = {x: verts[i * 2], y: verts[i * 2 + 1]};
    }
    return ret;
};

ColorForBody = function (body) {
    if (body.isStatic() || !body.isAwake()) {
        return color(128, 128, 128, 128);
    }
    return color(255, 0, 0, 128);
};

DrawShape = function (shape, renderer, body) {
    body = body || shape.m_body;
    if (!body) {
        log("cc.DrawShape(): missing body");
        return;
    }
    var shapeColor = ColorForBody(body);
    var type = shape.getType && shape.getType();
    var i, points, line;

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
        log("cc.DrawShape(): Unsupported planck shape type " + type);
    }
};

DrawConstraint = function (constraint) {
    var bodyA = constraint.getBodyA && constraint.getBodyA();
    var bodyB = constraint.getBodyB && constraint.getBodyB();
    if (!bodyA || !bodyB) return;
    var type = constraint.getType && constraint.getType();
    var anchorA = constraint.m_localAnchorA;
    var anchorB = constraint.m_localAnchorB;
    var a, b;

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

eachShape = function (world, fn) {
    if (!world || !fn) return;
    for (var body = world.getBodyList(); body; body = body.getNext()) {
        for (var fixture = body.getFixtureList(); fixture; fixture = fixture.getNext()) {
            fn(fixture.getShape(), null, body);
        }
    }
};

eachConstraint = function (world, fn) {
    if (!world || !fn) return;
    for (var joint = world.getJointList(); joint; joint = joint.getNext()) {
        fn(joint);
    }
};

PhysicsDebugNode = DrawNode.extend({
    _space: null,
    _className: "PhysicsDebugNode",

    ctor: function (space) {
        DrawNode.prototype.ctor.call(this);
        this._space = space;
    },

    getSpace: function () {
        return this._space;
    },

    setSpace: function (space) {
        this._space = space;
    },

    draw: function (context) {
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

PhysicsDebugNode.create = function (space) {
    return new PhysicsDebugNode(space);
};
