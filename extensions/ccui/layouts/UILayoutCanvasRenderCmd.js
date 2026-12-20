import { _renderContext } from '../../../CCBoot.js'
import { CustomRenderCmd } from '../../../cocos2d/core/base-nodes/CCNodeCanvasRenderCmd.js'
import { renderer } from '../../../CCBoot.js'
import { ClippingNode } from '../../../cocos2d/clipping-nodes/CCClippingNode.js'
import { ccui } from '../system/CocosGUI.js'
/****************************************************************************
 Copyright (c) 2011-2012 cocos2d-x.org
 Copyright (c) 2013-2014 Chukong Technologies Inc.

 http://www.cocos2d-x.org

 Permission is hereby granted, free of charge, to any person obtaining a copy
 of this software and associated documentation files (the "Software"), to deal
 in the Software without restriction, including without limitation the rights
 to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 copies of the Software, and to permit persons to whom the Software is
 furnished to do so, subject to the following conditions:

 The above copyright notice and this permission notice shall be included in
 all copies or substantial portions of the Software.

 THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 THE SOFTWARE.
 ****************************************************************************/

(function () {
    ccui.Layout.CanvasRenderCmd = function (renderable) {
        this._pNodeCmdCtor(renderable);
        this._needDraw = false;

        this._rendererSaveCmd = null;
        this._rendererClipCmd = null;
        this._rendererRestoreCmd = null;
    };

    var proto = ccui.Layout.CanvasRenderCmd.prototype = Object.create(ccui.ProtectedNode.CanvasRenderCmd.prototype);
    proto.constructor = ccui.Layout.CanvasRenderCmd;
    proto._layoutCmdCtor = ccui.Layout.CanvasRenderCmd;

    proto._onRenderSaveCmd = function (ctx, scaleX, scaleY) {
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

    proto._onRenderClipCmd = function (ctx) {
        var wrapper = ctx || _renderContext, context = wrapper.getContext();
        wrapper.restore();
        context.clip();
    };

    proto._onRenderRestoreCmd = function (ctx) {
        var wrapper = ctx || _renderContext, context = wrapper.getContext();

        wrapper.restore();
    };

    proto.rebindStencilRendering = function (stencil) {
        stencil._renderCmd.rendering = this.__stencilDraw;
        stencil._renderCmd._canUseDirtyRegion = true;
    };

    proto.__stencilDraw = function (ctx, scaleX, scaleY) {          //Only for Canvas
        //do nothing, rendering in layout
    };

    proto.stencilClippingVisit = proto.scissorClippingVisit = function (parentCmd) {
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

    ccui.Layout.CanvasRenderCmd._getSharedCache = function () {
        return (ClippingNode._sharedCache) || (ClippingNode._sharedCache = document.createElement("canvas"));
    };
})();
