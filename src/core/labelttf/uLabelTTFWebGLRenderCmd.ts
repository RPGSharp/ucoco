import '../sprites/uSpriteWebGLRenderCmd.js'
import { LabelTTF } from './uLabelTTF.js'
import { Sprite } from '../sprites/uSprite.js'
import { inject } from '../platform/uClass.js'
// ----------------------------------- LabelTTF WebGL render cmd ----------------------------
(function () {
    LabelTTF.WebGLRenderCmd = function (renderable: any) {
        this._spriteCmdCtor(renderable);
        this._cacheCmdCtor();
    };
    var proto = LabelTTF.WebGLRenderCmd.prototype = Object.create(Sprite.WebGLRenderCmd.prototype);

    inject(LabelTTF.CacheRenderCmd.prototype, proto);
    proto.constructor = LabelTTF.WebGLRenderCmd;
    proto._updateColor = function () {
    };
})();
