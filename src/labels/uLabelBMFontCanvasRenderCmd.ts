import '../core/base-nodes/uNodeCanvasRenderCmd.js'
import { LabelBMFont } from './uLabelBMFont.js'
import { Node } from '../core/base-nodes/uNode.js'
import { size } from '../core/cocoa/uGeometry.js'
import { rect } from '../core/cocoa/uGeometry.js'
(function () {
    LabelBMFont.CanvasRenderCmd = function (renderableObject: any) {
        this._rootCtor(renderableObject);
    };

    var proto = LabelBMFont.CanvasRenderCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);
    proto.constructor = LabelBMFont.CanvasRenderCmd;

    proto._updateCharTexture = function (fontChar: any, rect: any, key: any) {
        if (key === 32) {
            fontChar.setTextureRect(rect, false, size(0, 0));
        } else {
            // updating previous sprite
            fontChar.setTextureRect(rect, false);
            // restore to default in case they were modified
            fontChar.visible = true;
        }
    };

    proto._updateCharColorAndOpacity = function (fontChar: any) {
        // Color MUST be set before opacity, since opacity might change color if OpacityModifyRGB is on
        fontChar._displayedColor = this._displayedColor;
        fontChar._renderCmd.setDirtyFlag(Node._dirtyFlags.colorDirty);
        fontChar._displayedOpacity = this._displayedOpacity;
        fontChar._renderCmd.setDirtyFlag(Node._dirtyFlags.opacityDirty);
    };

    proto.setTexture = function (texture: any) {
        var node = this._node;
        var locChildren = node._children;
        var locDisplayedColor = this._displayedColor;
        for (var i = 0; i < locChildren.length; i++) {
            var selChild = locChildren[i];
            var cm = selChild._renderCmd;
            var childDColor = cm._displayedColor;
            if (node._texture !== cm._texture && (childDColor.r !== locDisplayedColor.r ||
                childDColor.g !== locDisplayedColor.g || childDColor.b !== locDisplayedColor.b))
                continue;
            selChild.texture = texture;
        }
        node._texture = texture;
    };

    proto._changeTextureColor = function () {
        var node = this._node;
        var texture = node._texture,
            contentSize = texture.getContentSize();

        var oTexture = node._texture,
            oElement = oTexture.getHtmlElementObj();
        var disColor = this._displayedColor;
        var textureRect = rect(0, 0, oElement.width, oElement.height);
        if (texture && contentSize.width > 0) {
            if (!oElement)
                return;
            var textureToRender = oTexture._generateColorTexture(disColor.r, disColor.g, disColor.b, textureRect);
            node.setTexture(textureToRender);
        }
    };

    proto._updateChildrenDisplayedOpacity = function (locChild: any) {
        Node.prototype.updateDisplayedOpacity.call(locChild, this._displayedOpacity);
    };

    proto._updateChildrenDisplayedColor = function (locChild: any) {
        Node.prototype.updateDisplayedColor.call(locChild, this._displayedColor);
    };

})();
