import '../core/base-nodes/uNodeWebGLRenderCmd.js'
import { PhysicsDebugNode } from './uPhysicsDebugNode.js'
import { math } from '../kazmath/Utility.js'
import { Node } from '../core/base-nodes/uNode.js'
import { DrawShape, DrawConstraint, eachShape, eachConstraint } from './uPhysicsDebugNode.js'
import { glBlendFunc } from '../shaders/uGLStateCache.js'
/**
 * PhysicsDebugNode's rendering objects of WebGL
 */
(function () {
    PhysicsDebugNode.WebGLRenderCmd = function (renderableObject: any) {
        this._rootCtor(renderableObject);
        this._needDraw = true;
        this._matrix = new math.Matrix4();
        this._matrix.identity();
    };

    PhysicsDebugNode.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    PhysicsDebugNode.WebGLRenderCmd.prototype.constructor = PhysicsDebugNode.WebGLRenderCmd;

    PhysicsDebugNode.WebGLRenderCmd.prototype.rendering = function (ctx: any) {
        var node = this._node;
        if (!node._space)
            return;

        eachShape(node._space, DrawShape.bind(node));
        eachConstraint(node._space, DrawConstraint.bind(node));

        var wt = this._worldTransform;
        this._matrix.mat[0] = wt.a;
        this._matrix.mat[4] = wt.c;
        this._matrix.mat[12] = wt.tx;
        this._matrix.mat[1] = wt.b;
        this._matrix.mat[5] = wt.d;
        this._matrix.mat[13] = wt.ty;

        //DrawNode.prototype.draw.call(node);
        glBlendFunc(node._blendFunc.src, node._blendFunc.dst);
        this._glProgramState.apply(this._matrix);
        node._render();

        node.clear();
    };
})();
