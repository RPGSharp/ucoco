import './uNodeCanvasRenderCmd.js'
import { AtlasNode } from './uAtlasNode.js'
import { color } from '../platform/uTypes.js'
import { Node } from './uNode.js'
import { log } from '../../components/uDebugger.js'
import { _LogInfos } from '../../components/uDebugger.js'
import { rect } from '../cocoa/uGeometry.js'
/**
 * AtlasNode's rendering objects of Canvas
 */
(function () {
    AtlasNode.CanvasRenderCmd = function (renderableObject: any) {
        this._rootCtor(renderableObject);
        this._needDraw = false;
        this._colorUnmodified = color.WHITE;
        this._textureToRender = null;
    };

    var proto = AtlasNode.CanvasRenderCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);
    proto.constructor = AtlasNode.CanvasRenderCmd;

    proto.initWithTexture = function (texture: any, tileWidth: any, tileHeight: any, itemsToRender: any) {
        var node = this._node;
        node._itemWidth = tileWidth;
        node._itemHeight = tileHeight;

        node._opacityModifyRGB = true;
        node._texture = texture;
        if (!node._texture) {
            log(_LogInfos.AtlasNode__initWithTexture);
            return false;
        }
        this._textureToRender = texture;
        this._calculateMaxItems();

        node.quadsToDraw = itemsToRender;
        return true;
    };

    proto.setColor = function (color3: any) {
        var node = this._node;
        var locRealColor = node._realColor;
        if ((locRealColor.r === color3.r) && (locRealColor.g === color3.g) && (locRealColor.b === color3.b))
            return;
        this._colorUnmodified = color3;
        this._changeTextureColor();
    };

    proto._changeTextureColor = function () {
        var node = this._node;
        var texture = node._texture,
            color = this._colorUnmodified,
            element = texture.getHtmlElementObj();
        var textureRect = rect(0, 0, element.width, element.height);
        if (texture === this._textureToRender)
            this._textureToRender = texture._generateColorTexture(color.r, color.g, color.b, textureRect);
        else
            texture._generateColorTexture(color.r, color.g, color.b, textureRect, this._textureToRender.getHtmlElementObj());
    };

    proto.setOpacity = function (opacity: any) {
        var node = this._node;
        Node.prototype.setOpacity.call(node, opacity);
    };

    proto._calculateMaxItems = function () {
        var node = this._node;
        var selTexture = node._texture;
        var size = selTexture.getContentSize();

        node._itemsPerColumn = 0 | (size.height / node._itemHeight);
        node._itemsPerRow = 0 | (size.width / node._itemWidth);
    };
})();
