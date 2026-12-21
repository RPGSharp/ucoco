import '../core/base-nodes/uNodeCanvasRenderCmd.js'
import '../core/base-nodes/uNodeWebGLRenderCmd.js'
import { onGameReady } from '../RuntimeState.js'
import { ParallaxNode } from './uParallaxNode.js'
import { Node } from '../core/base-nodes/uNode.js'
import { _renderType } from '../components/uBoot.js'
//TODO find a way to simple these code.

(function () {
    ParallaxNode.CanvasRenderCmd = function (renderable: any) {
        this._rootCtor(renderable);
        this._needDraw = false;
    };

    var proto = ParallaxNode.CanvasRenderCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);
    proto.constructor = ParallaxNode.CanvasRenderCmd;

    proto.updateStatus = function () {
        this._node._updateParallaxPosition();
        this.originUpdateStatus();
    };

    proto._syncStatus = function (parentCmd: any) {
        this._node._updateParallaxPosition();
        this._originSyncStatus(parentCmd);
    };
})();

onGameReady(function (game: any) {
game.addEventListener(game.EVENT_RENDERER_INITED, function () {
    if (_renderType !== game.RENDER_TYPE_WEBGL)
        return;

    ParallaxNode.WebGLRenderCmd = function (renderable: any) {
        this._rootCtor(renderable);
        this._needDraw = false;
    };

    var proto = ParallaxNode.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    proto.constructor = ParallaxNode.WebGLRenderCmd;

    proto.updateStatus = function () {
        this._node._updateParallaxPosition();
        this.originUpdateStatus();
    };

    proto._syncStatus = function (parentCmd: any) {
        this._node._updateParallaxPosition();
        this._originSyncStatus(parentCmd);
    };
});
})

