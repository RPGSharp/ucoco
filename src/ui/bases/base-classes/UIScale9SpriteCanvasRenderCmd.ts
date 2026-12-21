import '../../../core/base-nodes/uNodeCanvasRenderCmd.js'
import { Node } from '../../../core/base-nodes/uNode.js'
import { Scale9Sprite } from './UIScale9Sprite.js'
import { _renderContext } from '../../../components/uBoot.js'
import { g_NumberOfDraws, incGNumberOfDraws } from '../../../core/uDirector.js'
import { uUI } from '../system/CocosGUI.js'
(function() {
    uUI.Scale9Sprite.CanvasRenderCmd = function (renderable: any) {
        Node.CanvasRenderCmd.call(this, renderable);
        this._needDraw = true;

        this._state = uUI.Scale9Sprite.state.NORMAL;
        this._originalTexture = this._textureToRender = null;
    };

    var proto = uUI.Scale9Sprite.CanvasRenderCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);
    proto.constructor = uUI.Scale9Sprite.CanvasRenderCmd;

    proto.transform = function(parentCmd: any, recursive: any){
        this.originTransform(parentCmd, recursive);
        this._node._rebuildQuads();
    };

    proto.needDraw = function () {
        return this._needDraw && this._node.loaded();
    };

    proto._updateDisplayColor = function(parentColor: any){
        Node.RenderCmd.prototype._updateDisplayColor.call(this, parentColor);
        this._originalTexture = this._textureToRender = null;
    };

    proto.setState = function(state: any){
        if(this._state === state) return;

        this._state = state;
        this._originalTexture = this._textureToRender = null;
    };

    proto._setColorDirty = function () {
        this.setDirtyFlag(Node._dirtyFlags.colorDirty | Node._dirtyFlags.opacityDirty);
    };

    proto.rendering = function (ctx: any, scaleX: any, scaleY: any) {
        var node = this._node;
        var locDisplayOpacity = this._displayedOpacity;
        var alpha =  locDisplayOpacity/ 255;
        var locTexture = null;
        if (node._spriteFrame) locTexture = node._spriteFrame._texture;
        if (!node.loaded() || locDisplayOpacity === 0)
            return;
        if (this._textureToRender === null || this._originalTexture !== locTexture) {
            this._textureToRender = this._originalTexture = locTexture;
            if (Scale9Sprite.state.GRAY === this._state) {
                this._textureToRender = this._textureToRender._generateGrayTexture();
            }
            var color = node.getDisplayedColor();
            if (locTexture && (color.r !== 255 || color.g !==255 || color.b !== 255))
                this._textureToRender = this._textureToRender._generateColorTexture(color.r,color.g,color.b);
        }

        var wrapper = ctx || _renderContext, context = wrapper.getContext();
        wrapper.setTransform(this._worldTransform, scaleX, scaleY);
        wrapper.setCompositeOperation(Node.CanvasRenderCmd._getCompositeOperationByBlendFunc(node._blendFunc));
        wrapper.setGlobalAlpha(alpha);

        if (this._textureToRender) {
            if (node._quadsDirty) {
                node._rebuildQuads();
            }
            var sx: any,sy: any,sw: any,sh: any;
            var x: any, y: any, w: any,h: any;
            var textureWidth = this._textureToRender._pixelsWide;
            var textureHeight = this._textureToRender._pixelsHigh;
            var image = this._textureToRender._htmlElementObj;
            var vertices = node._vertices;
            var uvs = node._uvs;
            var i = 0, off = 0;

            if (node._renderingType === Scale9Sprite.RenderingType.SLICED) {
                // Sliced use a special vertices layout 16 vertices for 9 quads
                for (var r = 0; r < 3; ++r) {
                    for (var c = 0; c < 3; ++c) {
                        off = r*8 + c*2;
                        x = vertices[off];
                        y = vertices[off+1];
                        w = vertices[off+10] - x;
                        h = vertices[off+11] - y;
                        y = - y - h;

                        sx = uvs[off] * textureWidth;
                        sy = uvs[off+11] * textureHeight;
                        sw = (uvs[off+10] - uvs[off]) * textureWidth;
                        sh = (uvs[off+1] - uvs[off+11]) * textureHeight;

                        if (sw > 0 && sh > 0 && w > 0 && h > 0) {
                            context.drawImage(image,
                                              sx, sy, sw, sh,
                                              x, y, w, h);
                        }
                    }
                }
                incGNumberOfDraws(9);
            } else {
                var quadCount = Math.floor(node._vertCount / 4);
                for (i = 0, off = 0; i < quadCount; i++) {
                    x = vertices[off];
                    y = vertices[off+1];
                    w = vertices[off+6] - x;
                    h = vertices[off+7] - y;
                    y = - y - h;

                    sx = uvs[off] * textureWidth;
                    sy = uvs[off+7] * textureHeight;
                    sw = (uvs[off+6] - uvs[off]) * textureWidth;
                    sh = (uvs[off+1] - uvs[off+7]) * textureHeight;


                    if (this._textureToRender._pattern !== '') {
                        wrapper.setFillStyle(context.createPattern(image, this._textureToRender._pattern));
                        context.fillRect(x, y, w, h);
                    } else {
                        if (sw > 0 && sh > 0 && w > 0 && h > 0) {
                            context.drawImage(image,
                                              sx, sy, sw, sh,
                                              x, y, w, h);
                        }
                    }
                    off += 8;
                }
                incGNumberOfDraws(quadCount);
            }
        }
    };

})();
