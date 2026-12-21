import { _renderContext } from '../../../components/uBoot.js'
import { CustomRenderCmd } from '../../../core/base-nodes/uNodeCanvasRenderCmd.js'
import { renderer } from '../../../components/uBoot.js'
import { ClippingNode } from '../../../clipping-nodes/uClippingNode.js'
import { uUI } from '../system/CocosGUI.js'
(function () {
    uUI.Layout.CanvasRenderCmd = function (renderable: any) {
        this._pNodeCmdCtor(renderable);
        this._needDraw = false;

        this._rendererSaveCmd = null;
        this._rendererClipCmd = null;
        this._rendererRestoreCmd = null;
    };

    var proto = uUI.Layout.CanvasRenderCmd.prototype = Object.create(uUI.ProtectedNode.CanvasRenderCmd.prototype);
    proto.constructor = uUI.Layout.CanvasRenderCmd;
    proto._layoutCmdCtor = uUI.Layout.CanvasRenderCmd;

    proto._onRenderSaveCmd = function (ctx: any, scaleX: any, scaleY: any) {
        var wrapper = ctx || _renderContext, context = wrapper.getContext();
        wrapper.save();
        wrapper.save();
        wrapper.setTransform(this._worldTransform, scaleX, scaleY);
        var buffer = this._node._clippingStencil._renderCmd._buffer;

        for (var i = 0, bufLen = buffer.length; i < bufLen; i++) {
            var element = buffer[i], vertices = element.verts;
            var firstPoint = vertices[0];
            context.beginPath();
            context.moveTo(firstPoint.x, -firstPoint.y);
            for (var j = 1, len = vertices.length; j < len; j++)
                context.lineTo(vertices[j].x, -vertices[j].y);
            context.closePath();
        }
    };

    proto._onRenderClipCmd = function (ctx: any) {
        var wrapper = ctx || _renderContext, context = wrapper.getContext();
        wrapper.restore();
        context.clip();
    };

    proto._onRenderRestoreCmd = function (ctx: any) {
        var wrapper = ctx || _renderContext, context = wrapper.getContext();

        wrapper.restore();
    };

    proto.rebindStencilRendering = function (stencil: any) {
        stencil._renderCmd.rendering = this.__stencilDraw;
        stencil._renderCmd._canUseDirtyRegion = true;
    };

    proto.__stencilDraw = function (ctx: any, scaleX: any, scaleY: any) {          //Only for Canvas
        //do nothing, rendering in layout
    };

    proto.stencilClippingVisit = proto.scissorClippingVisit = function (parentCmd: any) {
        var node = this._node;
        if (!node._clippingStencil || !node._clippingStencil.isVisible())
            return;

        if (!this._rendererSaveCmd) {
            this._rendererSaveCmd = new CustomRenderCmd(this, this._onRenderSaveCmd);
            this._rendererClipCmd = new CustomRenderCmd(this, this._onRenderClipCmd);
            this._rendererRestoreCmd = new CustomRenderCmd(this, this._onRenderRestoreCmd);
        }

        renderer.pushRenderCommand(this._rendererSaveCmd);
        node._clippingStencil.visit(this);

        renderer.pushRenderCommand(this._rendererClipCmd);
    };

    proto.postStencilVisit = proto.postScissorVisit = function () {
        renderer.pushRenderCommand(this._rendererRestoreCmd);
    };

    uUI.Layout.CanvasRenderCmd._getSharedCache = function () {
        return (ClippingNode._sharedCache) || (ClippingNode._sharedCache = document.createElement("canvas"));
    };
})();
