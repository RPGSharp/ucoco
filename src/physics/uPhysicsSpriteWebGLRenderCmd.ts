import '../core/sprites/uSpriteWebGLRenderCmd.js'
import { PhysicsSprite } from './uPhysicsSprite.js'
import { Sprite } from '../core/sprites/uSprite.js'
/**
 * PhysicsSprite's rendering objects of WebGL
 */
(function () {
    PhysicsSprite.WebGLRenderCmd = function (renderableObject: any) {
        this._spriteCmdCtor(renderableObject);
        this._needDraw = true;
    };

    var proto = PhysicsSprite.WebGLRenderCmd.prototype = Object.create(Sprite.WebGLRenderCmd.prototype);
    proto.constructor = PhysicsSprite.WebGLRenderCmd;

    proto.spUploadData = Sprite.WebGLRenderCmd.prototype.uploadData;

    proto.uploadData = function (f32buffer: any, ui32buffer: any, vertexDataOffset: any) {
        //  This is a special class
        //  Sprite can not obtain sign
        //  So here must to calculate of each frame
        var node = this._node;
        node._syncPosition();
        if (!node._ignoreBodyRotation)
            node._syncRotation();
        this.transform(this.getParentRenderCmd(), true);

        return this.spUploadData(f32buffer, ui32buffer, vertexDataOffset);
    };
})();
