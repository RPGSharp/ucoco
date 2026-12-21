import '../core/base-nodes/uNodeWebGLRenderCmd.js'
import { ParticleBatchNode } from './uParticleBatchNode.js'
import { math } from '../kazmath/Utility.js'
import { Node } from '../core/base-nodes/uNode.js'
import { glBlendFuncForParticle } from '../shaders/uGLStateCache.js'
import { shaderCache } from '../shaders/uShaderCache.js'
import { SHADER_POSITION_TEXTURECOLOR } from '../core/platform/uMacro.js'
(function () {
    /**
     * ParticleBatchNode's rendering objects of WebGL
     */
    ParticleBatchNode.WebGLRenderCmd = function (renderable: any) {
        this._rootCtor(renderable);
        this._needDraw = true;
        this._matrix = new math.Matrix4();
        this._matrix.identity();
    };

    var proto = ParticleBatchNode.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    proto.constructor = ParticleBatchNode.WebGLRenderCmd;

    proto.rendering = function (ctx: any) {
        var _t = this._node;
        if (_t.textureAtlas.totalQuads === 0)
            return;

        var wt = this._worldTransform;
        this._matrix.mat[0] = wt.a;
        this._matrix.mat[4] = wt.c;
        this._matrix.mat[12] = wt.tx;
        this._matrix.mat[1] = wt.b;
        this._matrix.mat[5] = wt.d;
        this._matrix.mat[13] = wt.ty;

        this._glProgramState.apply(this._matrix);
        glBlendFuncForParticle(_t._blendFunc.src, _t._blendFunc.dst);
        _t.textureAtlas.drawQuads();
    };

    proto._initWithTexture = function () {
        this._shaderProgram = shaderCache.programForKey(SHADER_POSITION_TEXTURECOLOR);
    };
})();
