import '../core/base-nodes/uNodeWebGLRenderCmd.js'
import { DrawNode } from './uDrawNode.js'
import { math } from '../kazmath/Utility.js'
import { Node } from '../core/base-nodes/uNode.js'
import { glBlendFunc } from '../shaders/uGLStateCache.js'
(function () {
    DrawNode.WebGLRenderCmd = function (renderableObject: any) {
        this._rootCtor(renderableObject);
        this._needDraw = true;
        this._matrix = new math.Matrix4();
        this._matrix.identity();
    };

    DrawNode.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    DrawNode.WebGLRenderCmd.prototype.constructor = DrawNode.WebGLRenderCmd;

    DrawNode.WebGLRenderCmd.prototype.rendering = function (ctx: any) {
        var node = this._node;
        if (node._vertexCount > 0) {
            var wt = this._worldTransform;
            this._matrix.mat[0] = wt.a;
            this._matrix.mat[4] = wt.c;
            this._matrix.mat[12] = wt.tx;
            this._matrix.mat[1] = wt.b;
            this._matrix.mat[5] = wt.d;
            this._matrix.mat[13] = wt.ty;

            glBlendFunc(node._blendFunc.src, node._blendFunc.dst);
            this._glProgramState.apply(this._matrix);
            node._render();
        }
    };
})();
