import '../core/base-nodes/uNodeCanvasRenderCmd.js'
import { PhysicsDebugNode } from './uPhysicsDebugNode.js'
import { Node } from '../core/base-nodes/uNode.js'
import { DrawShape, DrawConstraint, eachShape, eachConstraint } from './uPhysicsDebugNode.js'
import { DrawNode } from '../shape-nodes/uDrawNode.js'
/**
 * PhysicsDebugNode's rendering objects of Canvas
 */
(function () {
    PhysicsDebugNode.CanvasRenderCmd = function (renderableObject: any) {
        this._rootCtor(renderableObject);
        this._buffer = renderableObject._buffer;
        this._needDraw = true;
    };

    var proto = PhysicsDebugNode.CanvasRenderCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);
    proto.constructor = PhysicsDebugNode.CanvasRenderCmd;

    proto.rendering = function (ctx: any, scaleX: any, scaleY: any) {
        var node = this._node;
        if (!node._space)
            return;
        eachShape(node._space, DrawShape.bind(node));
        eachConstraint(node._space, DrawConstraint.bind(node));
        DrawNode.CanvasRenderCmd.prototype.rendering.call(this, ctx, scaleX, scaleY);
        node.clear();
    };

    proto._drawDot = DrawNode.CanvasRenderCmd.prototype._drawDot;
    proto._drawSegment = DrawNode.CanvasRenderCmd.prototype._drawSegment;
    proto._drawPoly = DrawNode.CanvasRenderCmd.prototype._drawPoly;

})();
