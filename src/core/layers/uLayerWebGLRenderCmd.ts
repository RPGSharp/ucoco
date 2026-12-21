// Legacy globals/types kept for type checking only; runtime behavior is unchanged.
declare let i: any
declare const gl: any
import '../base-nodes/uNodeWebGLRenderCmd.js'
import { rect as _uRect } from '../cocoa/uGeometry.js'
import { Layer } from './uLayer.js'
import { Node } from '../base-nodes/uNode.js'
import { LayerColor } from './uLayer.js'
import { shaderCache } from '../../shaders/uShaderCache.js'
import { SHADER_POSITION_COLOR } from '../platform/uMacro.js'
import { _renderContext } from '../../components/uBoot.js'
import { math } from '../../kazmath/Utility.js'
import { glBlendFunc } from '../../shaders/uGLStateCache.js'
import { VERTEX_ATTRIB_POSITION } from '../platform/uMacro.js'
import { VERTEX_ATTRIB_COLOR } from '../platform/uMacro.js'
import { LayerGradient } from './uLayer.js'
import { Rect } from '../cocoa/uGeometry.js'
import { pAngleSigned } from '../support/uPointExtension.js'
import { p } from '../cocoa/uGeometry.js'
import { radiansToDegrees } from '../platform/uMacro.js'
import { affineTransformMake } from '../cocoa/uAffineTransform.js'
import { affineTransformRotate } from '../cocoa/uAffineTransform.js'
import { affineTransformScale } from '../cocoa/uAffineTransform.js'
import { pointApplyAffineTransform } from '../cocoa/uAffineTransform.js'
import { view } from '../../components/uBoot.js'
import { _rectApplyAffineTransformIn } from '../cocoa/uAffineTransform.js'
//-----------------------//
//  1. Layer          //
//  2. LayerColor     //
//  3. LayerGradient  //
//-----------------------//

/**
 * Layer's rendering objects of WebGL
 */
(function () {
    Layer.WebGLRenderCmd = function (renderable: any) {
        this._rootCtor(renderable);
        this._isBaked = false;
    };

    var proto = Layer.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    proto.constructor = Layer.WebGLRenderCmd;
    proto._layerCmdCtor = Layer.WebGLRenderCmd;

    proto.bake = function () {
    };

    proto.unbake = function () {
    };

    proto._bakeForAddChild = function () {
    };
})();

/**
 * LayerColor's rendering objects of WebGL
 */
(function () {
    var FLOAT_PER_VERTEX = 4;

    LayerColor.WebGLRenderCmd = function (renderable: any) {
        this._layerCmdCtor(renderable);
        this._needDraw = true;

        this._matrix = null;

        this.initData(4);
        this._color = new Uint32Array(1);
        this._vertexBuffer = null;

        this._shaderProgram = shaderCache.programForKey(SHADER_POSITION_COLOR);
    };
    var proto = LayerColor.WebGLRenderCmd.prototype = Object.create(Layer.WebGLRenderCmd.prototype);
    proto.constructor = LayerColor.WebGLRenderCmd;

    proto.initData = function (vertexCount: any) {
        this._data = new ArrayBuffer(16 * vertexCount);
        this._positionView = new Float32Array(this._data);
        this._colorView = new Uint32Array(this._data);
        this._dataDirty = true;
    };

    proto.transform = function (parentCmd: any, recursive: any) {
        this.originTransform(parentCmd, recursive);

        var node = this._node,
            width = node._contentSize.width,
            height = node._contentSize.height;

        var pos = this._positionView;
        pos[FLOAT_PER_VERTEX] = width;          // br.x
        pos[FLOAT_PER_VERTEX * 2 + 1] = height; // tl.y
        pos[FLOAT_PER_VERTEX * 3] = width;      // tr.x
        pos[FLOAT_PER_VERTEX * 3 + 1] = height; // tr.y
        pos[FLOAT_PER_VERTEX + 2] =
        pos[FLOAT_PER_VERTEX * 2 + 2] = 
        pos[FLOAT_PER_VERTEX * 3 + 2] = node._vertexZ;

        this._dataDirty = true;
    };

    proto._updateColor = function () {
        var color = this._displayedColor;
        this._color[0] = ((this._displayedOpacity << 24) | (color.b << 16) | (color.g << 8) | color.r);

        var colors = this._colorView;
        for (var i = 0; i < 4; i++) {
            colors[i * FLOAT_PER_VERTEX + 3] = this._color[0];
        }
        this._dataDirty = true;
    };

    proto.rendering = function (ctx: any) {
        var gl = ctx || _renderContext;
        var node = this._node;

        if (!this._matrix) {
            this._matrix = new math.Matrix4();
            this._matrix.identity();
        }

        var wt = this._worldTransform;
        this._matrix.mat[0] = wt.a;
        this._matrix.mat[4] = wt.c;
        this._matrix.mat[12] = wt.tx;
        this._matrix.mat[1] = wt.b;
        this._matrix.mat[5] = wt.d;
        this._matrix.mat[13] = wt.ty;

        if (this._dataDirty) {
            if (!this._vertexBuffer) {
                this._vertexBuffer = gl.createBuffer();
            }
            gl.bindBuffer(gl.ARRAY_BUFFER, this._vertexBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, this._data, gl.DYNAMIC_DRAW);
            this._dataDirty = false;
        }

	this._glProgramState.apply(this._matrix);
        glBlendFunc(node._blendFunc.src, node._blendFunc.dst);

        gl.bindBuffer(gl.ARRAY_BUFFER, this._vertexBuffer);
        gl.enableVertexAttribArray(VERTEX_ATTRIB_POSITION);
        gl.enableVertexAttribArray(VERTEX_ATTRIB_COLOR);

        gl.vertexAttribPointer(VERTEX_ATTRIB_POSITION, 3, gl.FLOAT, false, 16, 0);
        gl.vertexAttribPointer(VERTEX_ATTRIB_COLOR, 4, gl.UNSIGNED_BYTE, true, 16, 12);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    proto.updateBlendFunc = function (blendFunc: any) {
    };
})();

/**
 * LayerGradient's rendering objects of WebGL
 */
(function () {
    var FLOAT_PER_VERTEX = 4;

    LayerGradient.WebGLRenderCmd = function (renderable: any) {
        LayerColor.WebGLRenderCmd.call(this, renderable);
        this._needDraw = true;
        this._clipRect = new Rect();
        this._clippingRectDirty = false;
    };
    var proto = LayerGradient.WebGLRenderCmd.prototype = Object.create(LayerColor.WebGLRenderCmd.prototype);
    proto.constructor = LayerGradient.WebGLRenderCmd;

    proto.updateStatus = function () {
        var flags = Node._dirtyFlags, locFlag = this._dirtyFlag;
        if (locFlag & flags.gradientDirty) {
            this._dirtyFlag |= flags.colorDirty;
            this._updateVertex();
            this._dirtyFlag &= ~flags.gradientDirty;
        }

        this.originUpdateStatus();
    };

    proto._syncStatus = function (parentCmd: any) {
        var flags = Node._dirtyFlags, locFlag = this._dirtyFlag;
        if (locFlag & flags.gradientDirty) {
            this._dirtyFlag |= flags.colorDirty;
            this._updateVertex();
            this._dirtyFlag &= ~flags.gradientDirty;
        }

        this._originSyncStatus(parentCmd);
    };

    proto.transform = function (parentCmd: any, recursive: any) {
        this.originTransform(parentCmd, recursive);
        this._updateVertex();
    };

    proto._updateVertex = function () {
        var node = this._node, stops = node._colorStops;
        if (!stops || stops.length < 2)
            return;

        this._clippingRectDirty = true;
        var i: any, stopsLen = stops.length, verticesLen = stopsLen * 2, contentSize = node._contentSize;
        if (this._positionView.length / FLOAT_PER_VERTEX < verticesLen) {
            this.initData(verticesLen);
        }

        //init vertex
        var angle = Math.PI + pAngleSigned(p(0, -1), node._alongVector), locAnchor = p(contentSize.width / 2, contentSize.height / 2);
        var degrees = Math.round(radiansToDegrees(angle));
        var transMat = affineTransformMake(1, 0, 0, 1, locAnchor.x, locAnchor.y);
        transMat = affineTransformRotate(transMat, angle);
        var a: any, b: any;
        if (degrees < 90) {
            a = p(-locAnchor.x, locAnchor.y);
            b = p(locAnchor.x, locAnchor.y);
        } else if (degrees < 180) {
            a = p(locAnchor.x, locAnchor.y);
            b = p(locAnchor.x, -locAnchor.y);
        } else if (degrees < 270) {
            a = p(locAnchor.x, -locAnchor.y);
            b = p(-locAnchor.x, -locAnchor.y);
        } else {
            a = p(-locAnchor.x, -locAnchor.y);
            b = p(-locAnchor.x, locAnchor.y);
        }

        var sin = Math.sin(angle), cos = Math.cos(angle);
        var tx = Math.abs((a.x * cos - a.y * sin) / locAnchor.x), ty = Math.abs((b.x * sin + b.y * cos) / locAnchor.y);
        transMat = affineTransformScale(transMat, tx, ty);
        var pos = this._positionView;
        for (i = 0; i < stopsLen; i++) {
            var stop = stops[i], y = stop.p * contentSize.height;
            var p0 = pointApplyAffineTransform(-locAnchor.x, y - locAnchor.y, transMat);
            var offset = i * 2 * FLOAT_PER_VERTEX;
            pos[offset] = p0.x;
            pos[offset + 1] = p0.y;
            pos[offset + 2] = node._vertexZ;
            var p1 = pointApplyAffineTransform(contentSize.width - locAnchor.x, y - locAnchor.y, transMat);
            offset += FLOAT_PER_VERTEX;
            pos[offset] = p1.x;
            pos[offset + 1] = p1.y;
            pos[offset + 2] = node._vertexZ;
        }

        this._dataDirty = true;
    };

    proto._updateColor = function () {
        var node = this._node, stops = node._colorStops;
        if (!stops || stops.length < 2)
            return;

        var stopsLen = stops.length,
            stopColor: any,
            offset: any,
            colors = this._colorView,
            opacityf = this._displayedOpacity / 255;
        for (i = 0; i < stopsLen; i++) {
            stopColor = stops[i].color;
            this._color[0] = ((stopColor.a*opacityf) << 24) | (stopColor.b << 16) | (stopColor.g << 8) | stopColor.r;
            
            offset = i * 2 * FLOAT_PER_VERTEX;
            colors[offset + 3] = this._color[0];
            offset += FLOAT_PER_VERTEX;
            colors[offset + 3] = this._color[0];
        }
        this._dataDirty = true;
    };

    proto.rendering = function (ctx: any) {
        var context = ctx || _renderContext, node = this._node;

        if (!this._matrix) {
            this._matrix = new math.Matrix4();
            this._matrix.identity();
        }

        //it is too expensive to use stencil to clip, so it use Scissor,
        //but it has a bug when layer rotated and layer's content size less than canvas's size.
        var clippingRect = this._getClippingRect();
        context.enable(context.SCISSOR_TEST);
        view.setScissorInPoints(clippingRect.x, clippingRect.y, clippingRect.width, clippingRect.height);

        var wt = this._worldTransform;
        this._matrix.mat[0] = wt.a;
        this._matrix.mat[4] = wt.c;
        this._matrix.mat[12] = wt.tx;
        this._matrix.mat[1] = wt.b;
        this._matrix.mat[5] = wt.d;
        this._matrix.mat[13] = wt.ty;

        if (this._dataDirty) {
            if (!this._vertexBuffer) {
                this._vertexBuffer = gl.createBuffer();
            }
            gl.bindBuffer(gl.ARRAY_BUFFER, this._vertexBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, this._data, gl.DYNAMIC_DRAW);
            this._dataDirty = false;
        }

        //draw gradient layer
        this._glProgramState.apply(this._matrix);
        glBlendFunc(node._blendFunc.src, node._blendFunc.dst);

        gl.bindBuffer(gl.ARRAY_BUFFER, this._vertexBuffer);
        gl.enableVertexAttribArray(VERTEX_ATTRIB_POSITION);
        gl.enableVertexAttribArray(VERTEX_ATTRIB_COLOR);

        gl.vertexAttribPointer(VERTEX_ATTRIB_POSITION, 3, gl.FLOAT, false, 16, 0);
        gl.vertexAttribPointer(VERTEX_ATTRIB_COLOR, 4, gl.UNSIGNED_BYTE, true, 16, 12);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        context.disable(context.SCISSOR_TEST);
    };

    proto._getClippingRect = function () {
        if (this._clippingRectDirty) {
            var node = this._node;
            var rect = _uRect(0, 0, node._contentSize.width, node._contentSize.height);
            var trans = node.getNodeToWorldTransform();
            this._clipRect = _rectApplyAffineTransformIn(rect, trans);
        }
        return this._clipRect;
    };
})();
