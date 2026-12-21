import './uNodeWebGLRenderCmd.js'
import { AtlasNode } from './uAtlasNode.js'
import { color } from '../platform/uTypes.js'
import { math } from '../../kazmath/Utility.js'
import { shaderCache } from '../../shaders/uShaderCache.js'
import { SHADER_POSITION_TEXTURE_UCOLOR } from '../platform/uMacro.js'
import { _renderContext } from '../../components/uBoot.js'
import { Node } from './uNode.js'
import { SRC_ALPHA } from '../platform/uMacro.js'
import { ONE_MINUS_SRC_ALPHA } from '../platform/uMacro.js'
import { glBlendFunc } from '../../shaders/uGLStateCache.js'
import { BLEND_SRC } from '../platform/uMacro.js'
import { BLEND_DST } from '../platform/uMacro.js'
import { TextureAtlas } from '../textures/uTextureAtlas.js'
import { log } from '../../components/uDebugger.js'
import { _LogInfos } from '../../components/uDebugger.js'
/**
 * AtlasNode's rendering objects of WebGL
 */
(function () {
    AtlasNode.WebGLRenderCmd = function (renderableObject: any) {
        this._rootCtor(renderableObject);
        this._needDraw = true;
        this._textureAtlas = null;
        this._colorUnmodified = color.WHITE;
        this._colorF32Array = null;
        this._uniformColor = null;

        this._matrix = new math.Matrix4();
        this._matrix.identity();

        //shader stuff
        this._shaderProgram = shaderCache.programForKey(SHADER_POSITION_TEXTURE_UCOLOR);
        this._uniformColor = _renderContext.getUniformLocation(this._shaderProgram.getProgram(), "u_color");
    };

    var proto = AtlasNode.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    proto.constructor = AtlasNode.WebGLRenderCmd;

    proto._updateBlendFunc = function () {
        var node = this._node;
        if (!this._textureAtlas.texture.hasPremultipliedAlpha()) {
            node._blendFunc.src = SRC_ALPHA;
            node._blendFunc.dst = ONE_MINUS_SRC_ALPHA;
        }
    };

    proto._updateOpacityModifyRGB = function () {
        this._node._opacityModifyRGB = this._textureAtlas.texture.hasPremultipliedAlpha();
    };

    proto.rendering = function (ctx: any) {
        var context = ctx || _renderContext, node = this._node;

        var wt = this._worldTransform;
        this._matrix.mat[0] = wt.a;
        this._matrix.mat[4] = wt.c;
        this._matrix.mat[12] = wt.tx;
        this._matrix.mat[1] = wt.b;
        this._matrix.mat[5] = wt.d;
        this._matrix.mat[13] = wt.ty;

        this._glProgramState.apply(this._matrix);

        glBlendFunc(node._blendFunc.src, node._blendFunc.dst);
        if (this._uniformColor && this._colorF32Array) {
            context.uniform4fv(this._uniformColor, this._colorF32Array);
            this._textureAtlas.drawNumberOfQuads(node.quadsToDraw, 0);
        }
    };

    proto.initWithTexture = function (texture: any, tileWidth: any, tileHeight: any, itemsToRender: any) {
        var node = this._node;
        node._itemWidth = tileWidth;
        node._itemHeight = tileHeight;
        this._colorUnmodified = color.WHITE;
        node._opacityModifyRGB = true;

        node._blendFunc.src = BLEND_SRC;
        node._blendFunc.dst = BLEND_DST;

        var locRealColor = node._realColor;
        this._colorF32Array = new Float32Array([locRealColor.r / 255.0, locRealColor.g / 255.0, locRealColor.b / 255.0, node._realOpacity / 255.0]);
        this._textureAtlas = new TextureAtlas();
        this._textureAtlas.initWithTexture(texture, itemsToRender);

        if (!this._textureAtlas) {
            log(_LogInfos.AtlasNode__initWithTexture);
            return false;
        }

        this._updateBlendFunc();
        this._updateOpacityModifyRGB();
        this._calculateMaxItems();
        node.quadsToDraw = itemsToRender;

        return true;
    };

    proto.setColor = function (color3: any) {
        var temp = color(color3.r, color3.g, color3.b), node = this._node;
        this._colorUnmodified = color3;
        var locDisplayedOpacity = this._displayedOpacity;
        if (node._opacityModifyRGB) {
            temp.r = temp.r * locDisplayedOpacity / 255;
            temp.g = temp.g * locDisplayedOpacity / 255;
            temp.b = temp.b * locDisplayedOpacity / 255;
        }
        Node.prototype.setColor.call(node, temp);
    };

    proto.setOpacity = function (opacity: any) {
        var node = this._node;
        Node.prototype.setOpacity.call(node, opacity);
        // special opacity for premultiplied textures
        if (node._opacityModifyRGB) {
            node.color = this._colorUnmodified;
        }
    };

    proto._updateColor = function () {
        if (this._colorF32Array) {
            var locDisplayedColor = this._displayedColor;
            this._colorF32Array[0] = locDisplayedColor.r / 255.0;
            this._colorF32Array[1] = locDisplayedColor.g / 255.0;
            this._colorF32Array[2] = locDisplayedColor.b / 255.0;
            this._colorF32Array[3] = this._displayedOpacity / 255.0;
        }
    };

    proto.getTexture = function () {
        return this._textureAtlas.texture;
    };

    proto.setTexture = function (texture: any) {
        this._textureAtlas.texture = texture;
        this._updateBlendFunc();
        this._updateOpacityModifyRGB();
    };

    proto._calculateMaxItems = function () {
        var node = this._node;
        var selTexture = this._textureAtlas.texture;
        var size = selTexture.getContentSize();
        if (node._ignoreContentScaleFactor)
            size = selTexture.getContentSizeInPixels();

        node._itemsPerColumn = 0 | (size.height / node._itemHeight);
        node._itemsPerRow = 0 | (size.width / node._itemWidth);
    };
})();
