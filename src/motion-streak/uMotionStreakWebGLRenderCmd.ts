import '../core/base-nodes/uNodeWebGLRenderCmd.js'
import { MotionStreak } from './uMotionStreak.js'
import { math } from '../kazmath/Utility.js'
import { shaderCache } from '../shaders/uShaderCache.js'
import { SHADER_POSITION_TEXTURECOLOR } from '../core/platform/uMacro.js'
import { Node } from '../core/base-nodes/uNode.js'
import { Sprite } from '../core/sprites/uSprite.js'
import { _renderContext } from '../components/uBoot.js'
import { glBlendFunc } from '../shaders/uGLStateCache.js'
import { glBindTexture2D } from '../shaders/uGLStateCache.js'
import { VERTEX_ATTRIB_POSITION } from '../core/platform/uMacro.js'
import { VERTEX_ATTRIB_COLOR } from '../core/platform/uMacro.js'
import { VERTEX_ATTRIB_TEX_COORDS } from '../core/platform/uMacro.js'
import { g_NumberOfDraws, incGNumberOfDraws } from '../core/uDirector.js'
MotionStreak.WebGLRenderCmd = function (renderableObject: any) {
    this._rootCtor(renderableObject);
    this._needDraw = true;
    this._matrix = new math.Matrix4();
    this._matrix.identity();
    this._shaderProgram = shaderCache.programForKey(SHADER_POSITION_TEXTURECOLOR);
};

MotionStreak.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
MotionStreak.WebGLRenderCmd.prototype.constructor = Sprite.WebGLRenderCmd;

MotionStreak.WebGLRenderCmd.prototype.rendering = function (ctx: any) {
    var node = this._node;
    if (node._nuPoints <= 1)
        return;

    if (node.texture && node.texture.isLoaded()) {
        ctx = ctx || _renderContext;

        var wt = this._worldTransform;
        this._matrix.mat[0] = wt.a;
        this._matrix.mat[4] = wt.c;
        this._matrix.mat[12] = wt.tx;
        this._matrix.mat[1] = wt.b;
        this._matrix.mat[5] = wt.d;
        this._matrix.mat[13] = wt.ty;

        this._glProgramState.apply(this._matrix);
        glBlendFunc(node._blendFunc.src, node._blendFunc.dst);

        glBindTexture2D(node.texture);

        ctx.enableVertexAttribArray(VERTEX_ATTRIB_POSITION);
        ctx.enableVertexAttribArray(VERTEX_ATTRIB_COLOR);
        ctx.enableVertexAttribArray(VERTEX_ATTRIB_TEX_COORDS);

        //position
        ctx.bindBuffer(ctx.ARRAY_BUFFER, node._verticesBuffer);
        ctx.bufferData(ctx.ARRAY_BUFFER, node._vertices, ctx.DYNAMIC_DRAW);
        ctx.vertexAttribPointer(VERTEX_ATTRIB_POSITION, 2, ctx.FLOAT, false, 0, 0);

        //texcoords
        ctx.bindBuffer(ctx.ARRAY_BUFFER, node._texCoordsBuffer);
        ctx.bufferData(ctx.ARRAY_BUFFER, node._texCoords, ctx.DYNAMIC_DRAW);
        ctx.vertexAttribPointer(VERTEX_ATTRIB_TEX_COORDS, 2, ctx.FLOAT, false, 0, 0);

        //colors
        ctx.bindBuffer(ctx.ARRAY_BUFFER, node._colorPointerBuffer);
        ctx.bufferData(ctx.ARRAY_BUFFER, node._colorPointer, ctx.DYNAMIC_DRAW);
        ctx.vertexAttribPointer(VERTEX_ATTRIB_COLOR, 4, ctx.UNSIGNED_BYTE, true, 0, 0);

        ctx.drawArrays(ctx.TRIANGLE_STRIP, 0, node._nuPoints * 2);
        incGNumberOfDraws();
    }
};
