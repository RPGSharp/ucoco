export let BakeSprite: any
import { Sprite } from './uSprite.js'
import { CanvasContextWrapper } from '../renderer/RendererCanvas.js'
import { Texture2D } from '../textures/uTexture2D.js'
import { rect } from '../cocoa/uGeometry.js'
/**
 * BakeSprite is a type of sprite that will be cached.
 * @class * @extend Sprite
 */
BakeSprite = Sprite.extend(/** @lends BakeSprite# */{
    _cacheCanvas: null,
    _cacheContext: null,

    ctor: function(){
        Sprite.prototype.ctor.call(this);
        var canvasElement = document.createElement("canvas");
        canvasElement.width = canvasElement.height = 10;
        this._cacheCanvas = canvasElement;
        this._cacheContext = new CanvasContextWrapper(canvasElement.getContext("2d"));

        var texture = new Texture2D();
        texture.initWithElement(canvasElement);
        texture.handleLoadedTexture();
        this.setTexture(texture);
    },

    getCacheContext: function(){
        return this._cacheContext;
    },

    getCacheCanvas: function(){
        return this._cacheCanvas;
    },

    /**
     * reset the cache canvas size
     * @param sizeOrWidth - size or width
     * @param {Number} [height]
     */
    resetCanvasSize: function(sizeOrWidth: any, height: any){
        var locCanvas = this._cacheCanvas,
            locContext = this._cacheContext,
            strokeStyle = locContext._context.strokeStyle,
            fillStyle = locContext._context.fillStyle;
        if(height === undefined){
            height = sizeOrWidth.height;
            sizeOrWidth = sizeOrWidth.width;
        }
        locCanvas.width = sizeOrWidth;
        locCanvas.height = height;   //TODO note baidu browser      reset the context after set width or height
        if(strokeStyle !== locContext._context.strokeStyle)
            locContext._context.strokeStyle = strokeStyle;
        if(fillStyle !== locContext._context.fillStyle)
            locContext._context.fillStyle = fillStyle;
        this.getTexture().handleLoadedTexture();
        this.setTextureRect(rect(0,0, sizeOrWidth, height), false, null, false);
    }
});
