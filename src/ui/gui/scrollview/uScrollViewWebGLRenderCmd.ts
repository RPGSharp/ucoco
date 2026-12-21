import '../../../core/layers/uLayerWebGLRenderCmd.js'
import { ScrollView } from './uScrollView.js'
import { CustomRenderCmd } from '../../../core/base-nodes/uNodeCanvasRenderCmd.js'
import { Layer } from '../../../core/layers/uLayer.js'
import { view } from '../../../components/uBoot.js'
import { rectIntersection } from '../../../core/cocoa/uGeometry.js'
import { _renderContext } from '../../../components/uBoot.js'
(function () {
    ScrollView.WebGLRenderCmd = function (renderable: any) {
        this._layerCmdCtor(renderable);
        this._needDraw = false;

        this.startCmd = new CustomRenderCmd(this, this._startCmd);
        this.endCmd = new CustomRenderCmd(this, this._endCmd);
    };

    var proto = ScrollView.WebGLRenderCmd.prototype = Object.create(Layer.WebGLRenderCmd.prototype);
    proto.constructor = ScrollView.WebGLRenderCmd;

    proto._startCmd = function () {
        var node = this._node;
        var EGLViewer = view;
        var frame = node._getViewRect();
        if (EGLViewer.isScissorEnabled()) {
            node._scissorRestored = true;
            node._parentScissorRect = EGLViewer.getScissorRect();
            //set the intersection of m_tParentScissorRect and frame as the new scissor rect
            if (rectIntersection(frame, node._parentScissorRect)) {
                var locPSRect = node._parentScissorRect;
                var x = Math.max(frame.x, locPSRect.x);
                var y = Math.max(frame.y, locPSRect.y);
                var xx = Math.min(frame.x + frame.width, locPSRect.x + locPSRect.width);
                var yy = Math.min(frame.y + frame.height, locPSRect.y + locPSRect.height);
                EGLViewer.setScissorInPoints(x, y, xx - x, yy - y);
            }
        } else {
            var ctx = _renderContext;
            ctx.enable(ctx.SCISSOR_TEST);
            //clip
            EGLViewer.setScissorInPoints(frame.x, frame.y, frame.width, frame.height);
        }
    };

    proto._endCmd = function () {
        var node = this._node;
        if (node._scissorRestored) {  //restore the parent's scissor rect
            var rect = node._parentScissorRect;
            view.setScissorInPoints(rect.x, rect.y, rect.width, rect.height);
        } else {
            var ctx = _renderContext;
            ctx.disable(ctx.SCISSOR_TEST);
        }
    };
})();
