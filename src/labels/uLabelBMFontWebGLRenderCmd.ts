import '../core/base-nodes/uNodeWebGLRenderCmd.js'
import { LabelBMFont } from './uLabelBMFont.js'
import { Node } from '../core/base-nodes/uNode.js'
(function () {
    LabelBMFont.WebGLRenderCmd = function (renderableObject: any) {
        this._rootCtor(renderableObject);
    };

    var proto = LabelBMFont.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    proto.constructor = LabelBMFont.WebGLRenderCmd;

    proto.setTexture = function (texture: any) {
        this._node.setOpacityModifyRGB(this._node._texture.hasPremultipliedAlpha());
    };

    proto._updateCharTexture = function(fontChar: any, rect: any, key: any, isRotated: any){
        // updating previous sprite
        fontChar.setTextureRect(rect, isRotated);
        // restore to default in case they were modified
        fontChar.visible = true;
    };

    proto._changeTextureColor = function () {
    };

    proto._updateCharColorAndOpacity = function () {
    };
})();
