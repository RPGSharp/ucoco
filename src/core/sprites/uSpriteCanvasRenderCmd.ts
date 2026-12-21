// Legacy globals/types kept for type checking only; runtime behavior is unchanged.
declare const rect: any
import '../base-nodes/uNodeCanvasRenderCmd.js'
import { rect as _uRect } from '../cocoa/uGeometry.js'
import { Sprite } from './uSprite.js'
import { Node } from '../base-nodes/uNode.js'
import { rectEqualToRect } from '../cocoa/uGeometry.js'
import { Texture2D } from '../textures/uTexture2D.js'
import { error } from '../../components/uDebugger.js'
import { _LogInfos } from '../../components/uDebugger.js'
import { _renderContext } from '../../components/uBoot.js'
import { g_NumberOfDraws, incGNumberOfDraws } from '../uDirector.js'
import { _rectEqualToZero } from '../cocoa/uGeometry.js'
import { contentScaleFactor } from '../platform/uMacro.js'
(function () {
    Sprite.CanvasRenderCmd = function (renderable: any) {
        this._rootCtor(renderable);
        this._needDraw = true;
        this._textureCoord = {
            renderX: 0,                             //the x of texture coordinate for render, when texture tinted, its value doesn't equal x.
            renderY: 0,                             //the y of texture coordinate for render, when texture tinted, its value doesn't equal y.
            x: 0,                                   //the x of texture coordinate for node.
            y: 0,                                   //the y of texture coordinate for node.
            width: 0,
            height: 0,
            validRect: false
        };
        this._blendFuncStr = "source-over";
        this._colorized = false;
        this._canUseDirtyRegion = true;
        this._textureToRender = null;
    };

    var proto = Sprite.CanvasRenderCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);
    proto.constructor = Sprite.CanvasRenderCmd;
    proto._spriteCmdCtor = Sprite.CanvasRenderCmd;

    proto.setDirtyRecursively = function (value: any) {
    };

    proto._setTexture = function (texture: any) {
        var node = this._node;
        if (node._texture !== texture) {
            node._textureLoaded = texture ? texture._textureLoaded : false;
            node._texture = texture;

            var texSize = texture._contentSize;
            var rect = _uRect(0, 0, texSize.width, texSize.height);
            node.setTextureRect(rect);
            this._updateColor();
        }
    };

    proto._setColorDirty = function () {
        this.setDirtyFlag(Node._dirtyFlags.colorDirty | Node._dirtyFlags.opacityDirty);
    };

    proto.isFrameDisplayed = function (frame: any) {      //TODO there maybe has a bug
        var node = this._node;
        if (frame.getTexture() !== node._texture)
            return false;
        return rectEqualToRect(frame.getRect(), node._rect);
    };

    proto.updateBlendFunc = function (blendFunc: any) {
        this._blendFuncStr = Node.CanvasRenderCmd._getCompositeOperationByBlendFunc(blendFunc);
    };

    proto._setBatchNodeForAddChild = function (child: any) {
        return true;
    };

    proto._handleTextureForRotatedTexture = function (texture: any, rect: any, rotated: any, counterclockwise: any) {
        if (rotated && texture.isLoaded()) {
            var tempElement = texture.getHtmlElementObj();
            tempElement = Sprite.CanvasRenderCmd._cutRotateImageToCanvas(tempElement, rect, counterclockwise);
            var tempTexture = new Texture2D();
            tempTexture.initWithElement(tempElement);
            tempTexture.handleLoadedTexture();
            texture = tempTexture;
            rect.x = rect.y = 0;
            this._node._rect = rect(0, 0, rect.width, rect.height);
        }
        return texture;
    };

    proto._checkTextureBoundary = function (texture: any, rect: any, rotated: any) {
        if (texture && texture.url) {
            var _x = rect.x + rect.width, _y = rect.y + rect.height;
            if (_x > texture.width)
                error(_LogInfos.RectWidth, texture.url);
            if (_y > texture.height)
                error(_LogInfos.RectHeight, texture.url);
        }
    };

    proto.rendering = function (ctx: any, scaleX: any, scaleY: any) {
        var node = this._node;
        var locTextureCoord = this._textureCoord, alpha = (this._displayedOpacity / 255);
        var texture = this._textureToRender || node._texture;

        if ((texture && (locTextureCoord.width === 0 || locTextureCoord.height === 0 || !texture._textureLoaded)) || alpha === 0)
            return;

        var wrapper = ctx || _renderContext, context = wrapper.getContext();
        var locX = node._offsetPosition.x, locHeight = node._rect.height, locWidth = node._rect.width,
            locY = -node._offsetPosition.y - locHeight, image: any;

        wrapper.setTransform(this._worldTransform, scaleX, scaleY);
        wrapper.setCompositeOperation(this._blendFuncStr);
        wrapper.setGlobalAlpha(alpha);

        if (node._flippedX || node._flippedY)
            wrapper.save();
        if (node._flippedX) {
            locX = -locX - locWidth;
            context.scale(-1, 1);
        }
        if (node._flippedY) {
            locY = node._offsetPosition.y;
            context.scale(1, -1);
        }

        var sx: any, sy: any, sw: any, sh: any, x: any, y: any, w: any, h: any;
        if (this._colorized) {
            sx = 0;
            sy = 0;
        } else {
            sx = locTextureCoord.renderX;
            sy = locTextureCoord.renderY;
        }
        sw = locTextureCoord.width;
        sh = locTextureCoord.height;

        x = locX;
        y = locY;
        w = locWidth;
        h = locHeight;

        if (texture && texture._htmlElementObj) {
            image = texture._htmlElementObj;
            if (texture._pattern !== "") {
                wrapper.setFillStyle(context.createPattern(image, texture._pattern));
                context.fillRect(x, y, w, h);
            } else {
                context.drawImage(image,
                    sx, sy, sw, sh,
                    x, y, w, h);
            }
        } else {
            var contentSize = node._contentSize;
            if (locTextureCoord.validRect) {
                var curColor = this._displayedColor;
                wrapper.setFillStyle("rgba(" + curColor.r + "," + curColor.g + "," + curColor.b + ",1)");
                context.fillRect(x, y, contentSize.width * scaleX, contentSize.height * scaleY);
            }
        }
        if (node._flippedX || node._flippedY)
            wrapper.restore();
        incGNumberOfDraws();
    };

    proto._updateColor = function () {
        var node = this._node;

        var texture = node._texture, rect = this._textureCoord;
        var dColor = this._displayedColor;

        if (texture) {
            if (dColor.r !== 255 || dColor.g !== 255 || dColor.b !== 255) {
                this._textureToRender = texture._generateColorTexture(dColor.r, dColor.g, dColor.b, rect);
                this._colorized = true;
            } else if (texture) {
                this._textureToRender = texture;
                this._colorized = false;
            }
        }
    };

    proto._textureLoadedCallback = function (sender: any) {
        var node = this;
        if (node._textureLoaded)
            return;

        node._textureLoaded = true;
        var locRect = node._rect, locRenderCmd = this._renderCmd;
        if (!locRect) {
            locRect = rect(0, 0, sender.width, sender.height);
        } else if (_rectEqualToZero(locRect)) {
            locRect.width = sender.width;
            locRect.height = sender.height;
        }

        node.texture = sender;
        node.setTextureRect(locRect, node._rectRotated);

        //set the texture's color after the it loaded
        var locColor = locRenderCmd._displayedColor;
        if (locColor.r !== 255 || locColor.g !== 255 || locColor.b !== 255)
            locRenderCmd._updateColor();

        // by default use "Self Render".
        // if the sprite is added to a batchnode, then it will automatically switch to "batchnode Render"
        node.setBatchNode(node._batchNode);
        node.dispatchEvent("load");
    };

    proto._setTextureCoords = function (rect: any, needConvert: any) {
        if (needConvert === undefined)
            needConvert = true;
        var locTextureRect = this._textureCoord,
            scaleFactor = needConvert ? contentScaleFactor() : 1;
        locTextureRect.renderX = locTextureRect.x = 0 | (rect.x * scaleFactor);
        locTextureRect.renderY = locTextureRect.y = 0 | (rect.y * scaleFactor);
        locTextureRect.width = 0 | (rect.width * scaleFactor);
        locTextureRect.height = 0 | (rect.height * scaleFactor);
        locTextureRect.validRect = !(locTextureRect.width === 0 || locTextureRect.height === 0 || locTextureRect.x < 0 || locTextureRect.y < 0);
    };

    Sprite.CanvasRenderCmd._cutRotateImageToCanvas = function (texture: any, rect: any, counterclockwise: any) {
        if (!texture)
            return null;

        if (!rect)
            return texture;

        counterclockwise = counterclockwise == null ? true : counterclockwise;   // texture package is counterclockwise, spine is clockwise

        var nCanvas = document.createElement("canvas");
        nCanvas.width = rect.width;
        nCanvas.height = rect.height;
        var ctx: any = nCanvas.getContext("2d");
        ctx.translate(nCanvas.width / 2, nCanvas.height / 2);
        if (counterclockwise)
            ctx.rotate(-1.5707963267948966);
        else
            ctx.rotate(1.5707963267948966);
        ctx.drawImage(texture, rect.x, rect.y, rect.height, rect.width, -rect.height / 2, -rect.width / 2, rect.height, rect.width);
        return nCanvas;
    };
})();
