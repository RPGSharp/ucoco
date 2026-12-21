import '../core/sprites/uSpriteCanvasRenderCmd.js'
import { PhysicsSprite } from './uPhysicsSprite.js'
import { Sprite } from '../core/sprites/uSprite.js'
/**
 * PhysicsSprite's rendering objects of Canvas
 */
(function () {
    PhysicsSprite.CanvasRenderCmd = function (renderableObject: any) {
        this._spriteCmdCtor(renderableObject);
        this._needDraw = true;
    };

    var proto = PhysicsSprite.CanvasRenderCmd.prototype = Object.create(Sprite.CanvasRenderCmd.prototype);
    proto.constructor = PhysicsSprite.CanvasRenderCmd;

    proto.rendering = function (ctx: any, scaleX: any, scaleY: any) {
        //  This is a special class
        //  Sprite can not obtain sign
        //  So here must to calculate of each frame
        var node = this._node;
        node._syncPosition();
        if (!node._ignoreBodyRotation)
            node._syncRotation();
        this.transform(this.getParentRenderCmd());

        Sprite.CanvasRenderCmd.prototype.rendering.call(this, ctx, scaleX, scaleY);
    };

})();
