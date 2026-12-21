import '../core/base-nodes/uNodeCanvasRenderCmd.js'
import { ParticleBatchNode } from './uParticleBatchNode.js'
import { Node } from '../core/base-nodes/uNode.js'
(function () {
    /**
     * ParticleBatchNode's rendering objects of Canvas
     */
    ParticleBatchNode.CanvasRenderCmd = function (renderable: any) {
        this._rootCtor(renderable);
        this._needDraw = false;
    };

    var proto = ParticleBatchNode.CanvasRenderCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);
    proto.constructor = ParticleBatchNode.CanvasRenderCmd;

    proto._initWithTexture = function () {
    };
})();
