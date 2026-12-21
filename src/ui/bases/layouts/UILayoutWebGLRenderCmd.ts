// Legacy globals kept for type checking only; runtime behavior is unchanged.
declare const cmd: any
import { Node } from '../../../core/base-nodes/uNode.js'
import { _renderContext } from '../../../components/uBoot.js'
import { view } from '../../../components/uBoot.js'
import { rectEqualToRect } from '../../../core/cocoa/uGeometry.js'
import { stencilBits } from '../../../clipping-nodes/uClippingNodeWebGLRenderCmd.js'
import { log } from '../../../components/uDebugger.js'
import { CustomRenderCmd } from '../../../core/base-nodes/uNodeCanvasRenderCmd.js'
import { renderer } from '../../../components/uBoot.js'
import { current_stack } from '../../../kazmath/gl/Matrix.js'
import { uUI } from '../system/CocosGUI.js'
(function () {
    if (!uUI.ProtectedNode.WebGLRenderCmd)
        return;
    uUI.Layout.WebGLRenderCmd = function (renderable: any) {
        this._pNodeCmdCtor(renderable);
        this._needDraw = false;

        this._currentStencilEnabled = 0;
        this._scissorOldState = false;
        this._clippingOldRect = null;

        this._mask_layer_le = 0;

        this._beforeVisitCmdStencil = null;
        this._afterDrawStencilCmd = null;
        this._afterVisitCmdStencil = null;
        this._beforeVisitCmdScissor = null;
        this._afterVisitCmdScissor = null;
    };

    var proto = uUI.Layout.WebGLRenderCmd.prototype = Object.create(uUI.ProtectedNode.WebGLRenderCmd.prototype);
    proto.constructor = uUI.Layout.WebGLRenderCmd;
    proto._layoutCmdCtor = uUI.Layout.CanvasRenderCmd;

    proto._syncStatus = function (parentCmd: any) {
        this._originSyncStatus(parentCmd);

        if (parentCmd && (parentCmd._dirtyFlag & Node._dirtyFlags.transformDirty))
            this._node._clippingRectDirty = true;
    };
    
    proto._onBeforeVisitStencil = function (ctx: any) {
        var gl = ctx || _renderContext;

        uUI.Layout.WebGLRenderCmd._layer++;

        var mask_layer = 0x1 << uUI.Layout.WebGLRenderCmd._layer;
        var mask_layer_l = mask_layer - 1;
        this._mask_layer_le = mask_layer | mask_layer_l;

        // manually save the stencil state
        this._currentStencilEnabled = gl.isEnabled(gl.STENCIL_TEST);

        gl.clear(gl.DEPTH_BUFFER_BIT);

        gl.enable(gl.STENCIL_TEST);

        gl.depthMask(false);

        gl.stencilFunc(gl.NEVER, mask_layer, mask_layer);
        gl.stencilOp(gl.REPLACE, gl.KEEP, gl.KEEP);

        gl.stencilMask(mask_layer);
        gl.clear(gl.STENCIL_BUFFER_BIT);
    };

    proto._onAfterDrawStencil = function (ctx: any) {
        var gl = ctx || _renderContext;
        gl.depthMask(true);
        gl.stencilFunc(gl.EQUAL, this._mask_layer_le, this._mask_layer_le);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
    };

    proto._onAfterVisitStencil = function (ctx: any) {
        var gl = ctx || _renderContext;

        uUI.Layout.WebGLRenderCmd._layer--;

        if (this._currentStencilEnabled) {
            var mask_layer = 0x1 << uUI.Layout.WebGLRenderCmd._layer;
            var mask_layer_l = mask_layer - 1;
            var mask_layer_le = mask_layer | mask_layer_l;

            gl.stencilMask(mask_layer);
            gl.stencilFunc(gl.EQUAL, mask_layer_le, mask_layer_le);
        }
        else {
            gl.disable(gl.STENCIL_TEST);
        }
    };

    proto._onBeforeVisitScissor = function (ctx: any) {
        this._node._clippingRectDirty = true;
        var clippingRect = this._node._getClippingRect();
        var gl = ctx || _renderContext;

        this._scissorOldState = gl.isEnabled(gl.SCISSOR_TEST);

        if (!this._scissorOldState) {
            gl.enable(gl.SCISSOR_TEST);
            view.setScissorInPoints(clippingRect.x, clippingRect.y, clippingRect.width, clippingRect.height);
        }
        else {
            this._clippingOldRect = view.getScissorRect();
            if (!rectEqualToRect(this._clippingOldRect, clippingRect))
                view.setScissorInPoints(clippingRect.x, clippingRect.y, clippingRect.width, clippingRect.height);
        }
    };

    proto._onAfterVisitScissor = function (ctx: any) {
        var gl = ctx || _renderContext;
        if (this._scissorOldState) {
            if (!rectEqualToRect(this._clippingOldRect, this._node._clippingRect)) {
                view.setScissorInPoints(this._clippingOldRect.x,
                    this._clippingOldRect.y,
                    this._clippingOldRect.width,
                    this._clippingOldRect.height);
            }
        }
        else {
            gl.disable(gl.SCISSOR_TEST);
        }
    };

    proto.rebindStencilRendering = function (stencil: any) {
    };

    proto.transform = function (parentCmd: any, recursive: any) {
        var node = this._node;
        this.pNodeTransform(parentCmd, recursive);
        if (node._clippingStencil)
            node._clippingStencil._renderCmd.transform(this, recursive);
    };

    proto.stencilClippingVisit = function (parentCmd: any) {
        var node = this._node;
        if (!node._clippingStencil || !node._clippingStencil.isVisible())
            return;

        // all the _stencilBits are in use?
        if (uUI.Layout.WebGLRenderCmd._layer + 1 === stencilBits) {
            // warn once
            uUI.Layout.WebGLRenderCmd._visit_once = true;
            if (uUI.Layout.WebGLRenderCmd._visit_once) {
                log("Nesting more than " + stencilBits + "stencils is not supported. Everything will be drawn without stencil for this node and its childs.");
                uUI.Layout.WebGLRenderCmd._visit_once = false;
            }
            // draw everything, as if there where no stencil
            return;
        }

        if (!this._beforeVisitCmdStencil) {
            this._beforeVisitCmdStencil = new CustomRenderCmd(this, this._onBeforeVisitStencil);
            this._afterDrawStencilCmd = new CustomRenderCmd(this, this._onAfterDrawStencil);
            this._afterVisitCmdStencil = new CustomRenderCmd(this, this._onAfterVisitStencil);
        }

        renderer.pushRenderCommand(this._beforeVisitCmdStencil);

        //optimize performance for javascript
        var currentStack: any = current_stack;
        currentStack.stack.push(currentStack.top);
        currentStack.top = this._stackMatrix;

        node._clippingStencil.visit(this);

        renderer.pushRenderCommand(this._afterDrawStencilCmd);
    };

    proto.postStencilVisit = function () {
        renderer.pushRenderCommand(cmd._afterVisitCmdStencil);
        current_stack!.top = (current_stack!.stack as any).pop();
    };

    proto.scissorClippingVisit = function (parentCmd: any) {
        if (!this._beforeVisitCmdScissor) {
            this._beforeVisitCmdScissor = new CustomRenderCmd(this, this._onBeforeVisitScissor);
            this._afterVisitCmdScissor = new CustomRenderCmd(this, this._onAfterVisitScissor);
        }
        renderer.pushRenderCommand(this._beforeVisitCmdScissor);
    };

    proto.postScissorVisit = function () {
        renderer.pushRenderCommand(this._afterVisitCmdScissor);
    };

    uUI.Layout.WebGLRenderCmd._layer = -1;
    uUI.Layout.WebGLRenderCmd._visit_once = null;
})();
