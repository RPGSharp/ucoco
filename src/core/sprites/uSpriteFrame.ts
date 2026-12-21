export let SpriteFrame: any
import { Class } from '../platform/uClass.js'
import { p } from '../cocoa/uGeometry.js'
import { size } from '../cocoa/uGeometry.js'
import { rectPixelsToPoints } from '../platform/uMacro.js'
import { rectPointsToPixels } from '../platform/uMacro.js'
import { _pointPixelsToPointsOut } from '../platform/uMacro.js'
import { textureCache } from '../textures/uTextureCache.js'
import { _renderType } from '../../components/uBoot.js'
import { game } from '../../components/uBoot.js'
import { Sprite } from './uSprite.js'
import { Texture2D } from '../textures/uTexture2D.js'
import { error } from '../../components/uDebugger.js'
import { _LogInfos } from '../../components/uDebugger.js'
import { _sizePixelsToPointsOut } from '../platform/uMacro.js'
import { EventHelper } from '../event-manager/uEventHelper.js'
import { rect } from '../cocoa/uGeometry.js'
/**
 * <p>
 *    A SpriteFrame has:<br/>
 *      - texture: A Texture2D that will be used by the Sprite<br/>
 *      - rectangle: A rectangle of the texture<br/>
 *    <br/>
 *    You can modify the frame of a Sprite by doing:<br/>
 * </p>
 * @class * @extends Class
 *
 * @param filename - * @param rect - If parameters' length equal 2, rect in points, else rect in pixels
 * @param {Boolean} [rotated] Whether the frame is rotated in the texture
 * @param {Point} [offset] The offset of the frame in the texture
 * @param {Size} [originalSize] The size of the frame in the texture
 *
 * @example
 * // 1. Create a SpriteFrame with image path
 * var frame1 = new SpriteFrame("res/grossini_dance.png",rect(0,0,90,128));
 * var frame2 = new SpriteFrame("res/grossini_dance.png",rect(0,0,90,128),false,0,size(90,128));
 *
 * // 2. Create a SpriteFrame with a texture, rect, rotated, offset and originalSize in pixels.
 * var texture = textureCache.addImage("res/grossini_dance.png");
 * var frame1 = new SpriteFrame(texture, rect(0,0,90,128));
 * var frame2 = new SpriteFrame(texture, rect(0,0,90,128),false,0,size(90,128));
 */
SpriteFrame = Class.extend(/** @lends SpriteFrame# */{
    _offset: null,
    _originalSize: null,
    _rectInPixels: null,
    _rotated: false,
    _rect: null,
    _offsetInPixels: null,
    _originalSizeInPixels: null,
    _texture: null,
    _textureFilename: "",
    _textureLoaded: false,

    ctor: function (filename: any, rect: any, rotated: any, offset: any, originalSize: any) {
        this._offset = p(0, 0);
        this._offsetInPixels = p(0, 0);
        this._originalSize = size(0, 0);
        this._rotated = false;
        this._originalSizeInPixels = size(0, 0);
        this._textureFilename = "";
        this._texture = null;
        this._textureLoaded = false;

        if (filename !== undefined && rect !== undefined) {
            if (rotated === undefined || offset === undefined || originalSize === undefined)
                this.initWithTexture(filename, rect);
            else
                this.initWithTexture(filename, rect, rotated, offset, originalSize);
        }
    },

    /**
     * Returns whether the texture have been loaded
     * @returns {boolean}
     */
    textureLoaded: function () {
        return this._textureLoaded;
    },

    /**
     * Add a event listener for texture loaded event.
     * @param callback - * @param target - * @deprecated since 3.1, please use addEventListener instead
     */
    addLoadedEventListener: function (callback: any, target: any) {
        this.addEventListener("load", callback, target);
    },

    /**
     * Gets the rect of the frame in the texture
     * @returns {Rect}
     */
    getRectInPixels: function () {
        var locRectInPixels = this._rectInPixels;
        return rect(locRectInPixels.x, locRectInPixels.y, locRectInPixels.width, locRectInPixels.height);
    },

    /**
     * Sets the rect of the frame in the texture
     * @param rectInPixels - */
    setRectInPixels: function (rectInPixels: any) {
        if (!this._rectInPixels) {
            this._rectInPixels = rect(0, 0, 0, 0);
        }
        this._rectInPixels.x = rectInPixels.x;
        this._rectInPixels.y = rectInPixels.y;
        this._rectInPixels.width = rectInPixels.width;
        this._rectInPixels.height = rectInPixels.height;
        this._rect = rectPixelsToPoints(rectInPixels);
    },

    /**
     * Returns whether the sprite frame is rotated in the texture.
     * @returns {Boolean}
     */
    isRotated: function () {
        return this._rotated;
    },

    /**
     * Set whether the sprite frame is rotated in the texture.
     * @param bRotated - */
    setRotated: function (bRotated: any) {
        this._rotated = bRotated;
    },

    /**
     * Returns the rect of the sprite frame in the texture
     * @returns {Rect}
     */
    getRect: function () {
        var locRect = this._rect;
        return rect(locRect.x, locRect.y, locRect.width, locRect.height);
    },

    /**
     * Sets the rect of the sprite frame in the texture
     * @param rect - */
    setRect: function (rect: any) {
        if (!this._rect) {
            this._rect = rect(0, 0, 0, 0);
        }
        this._rect.x = rect.x;
        this._rect.y = rect.y;
        this._rect.width = rect.width;
        this._rect.height = rect.height;
        this._rectInPixels = rectPointsToPixels(this._rect);
    },

    /**
     * Returns the offset of the sprite frame in the texture in pixel
     * @returns {Point}
     */
    getOffsetInPixels: function () {
        return p(this._offsetInPixels);
    },

    /**
     * Sets the offset of the sprite frame in the texture in pixel
     * @param offsetInPixels - */
    setOffsetInPixels: function (offsetInPixels: any) {
        this._offsetInPixels.x = offsetInPixels.x;
        this._offsetInPixels.y = offsetInPixels.y;
        _pointPixelsToPointsOut(this._offsetInPixels, this._offset);
    },

    /**
     * Returns the original size of the trimmed image
     * @returns {Size}
     */
    getOriginalSizeInPixels: function () {
        return size(this._originalSizeInPixels);
    },

    /**
     * Sets the original size of the trimmed image
     * @param sizeInPixels - */
    setOriginalSizeInPixels: function (sizeInPixels: any) {
        this._originalSizeInPixels.width = sizeInPixels.width;
        this._originalSizeInPixels.height = sizeInPixels.height;
    },

    /**
     * Returns the original size of the trimmed image
     * @returns {Size}
     */
    getOriginalSize: function () {
        return size(this._originalSize);
    },

    /**
     * Sets the original size of the trimmed image
     * @param sizeInPixels - */
    setOriginalSize: function (sizeInPixels: any) {
        this._originalSize.width = sizeInPixels.width;
        this._originalSize.height = sizeInPixels.height;
    },

    /**
     * Returns the texture of the frame
     * @returns {Texture2D}
     */
    getTexture: function () {
        if (this._texture)
            return this._texture;
        if (this._textureFilename !== "") {
            var locTexture = textureCache.addImage(this._textureFilename);
            if (locTexture)
                this._textureLoaded = locTexture.isLoaded();
            return locTexture;
        }
        return null;
    },

    /**
     * Sets the texture of the frame, the texture is retained automatically
     * @param texture - */
    setTexture: function (this: any, texture: any) {
        if (this._texture !== texture) {
            var locLoaded = texture.isLoaded();
            this._textureLoaded = locLoaded;
            this._texture = texture;
            if (!locLoaded) {
                texture.addEventListener("load", function (this: any, sender: any) {
                    this._textureLoaded = true;
                    if (this._rotated && _renderType === game.RENDER_TYPE_CANVAS) {
                        var tempElement = sender.getHtmlElementObj();
                        tempElement = Sprite.CanvasRenderCmd._cutRotateImageToCanvas(tempElement, this.getRect());
                        var tempTexture = new Texture2D();
                        tempTexture.initWithElement(tempElement);
                        tempTexture.handleLoadedTexture();
                        this.setTexture(tempTexture);

                        var rect = this.getRect();
                        this.setRect(rect(0, 0, rect.width, rect.height));
                    }
                    var locRect = this._rect;
                    if (locRect.width === 0 && locRect.height === 0) {
                        var w = sender.width, h = sender.height;
                        this._rect.width = w;
                        this._rect.height = h;
                        this._rectInPixels = rectPointsToPixels(this._rect);
                        this._originalSizeInPixels.width = this._rectInPixels.width;
                        this._originalSizeInPixels.height = this._rectInPixels.height;
                        this._originalSize.width = w;
                        this._originalSize.height = h;
                    }
                    //dispatch 'load' event of SpriteFrame
                    this.dispatchEvent("load");
                }, this);
            }
        }
    },

    /**
     * Returns the offset of the frame in the texture
     * @returns {Point}
     */
    getOffset: function () {
        return p(this._offset);
    },

    /**
     * Sets the offset of the frame in the texture
     * @param offsets - */
    setOffset: function (offsets: any) {
        this._offset.x = offsets.x;
        this._offset.y = offsets.y;
    },

    /**
     * Clone the sprite frame
     * @returns {SpriteFrame}
     */
    clone: function () {
        var frame = new SpriteFrame();
        frame.initWithTexture(this._textureFilename, this._rectInPixels, this._rotated, this._offsetInPixels, this._originalSizeInPixels);
        frame.setTexture(this._texture);
        return frame;
    },

    /**
     * Copy the sprite frame
     * @returns {SpriteFrame}
     */
    copyWithZone: function () {
        var copy = new SpriteFrame();
        copy.initWithTexture(this._textureFilename, this._rectInPixels, this._rotated, this._offsetInPixels, this._originalSizeInPixels);
        copy.setTexture(this._texture);
        return copy;
    },

    /**
     * Copy the sprite frame
     * @returns {SpriteFrame}
     */
    copy: function () {
        return this.copyWithZone();
    },

    /**
     * Initializes SpriteFrame with Texture, rect, rotated, offset and originalSize in pixels.<br/>
     * Please pass parameters to the constructor to initialize the sprite, do not call this function yourself.
     * @param texture - * @param rect - if parameters' length equal 2, rect in points, else rect in pixels
     * @param {Boolean} [rotated=false]
     * @param {Point} [offset=p(0,0)]
     * @param {Size} [originalSize=rect.size]
     * @returns {Boolean}
     */
    initWithTexture: function (texture: any, rect: any, rotated: any, offset: any, originalSize: any) {
        if (arguments.length === 2)
            rect = rectPointsToPixels(rect);

        offset = offset || p(0, 0);
        originalSize = originalSize || rect;
        rotated = rotated || false;

        if (typeof texture === 'string') {
            this._texture = null;
            this._textureFilename = texture;
        } else if (texture instanceof Texture2D) {
            this.setTexture(texture);
        }

        texture = this.getTexture();

        this._rectInPixels = rect;
        this._rect = rectPixelsToPoints(rect);

        if (texture && texture.url && texture.isLoaded()) {
            var _x: any, _y: any;
            if (rotated) {
                _x = rect.x + rect.height;
                _y = rect.y + rect.width;
            } else {
                _x = rect.x + rect.width;
                _y = rect.y + rect.height;
            }
            if (_x > texture.getPixelsWide()) {
                error(_LogInfos.RectWidth, texture.url);
            }
            if (_y > texture.getPixelsHigh()) {
                error(_LogInfos.RectHeight, texture.url);
            }
        }

        this._offsetInPixels.x = offset.x;
        this._offsetInPixels.y = offset.y;
        _pointPixelsToPointsOut(offset, this._offset);
        this._originalSizeInPixels.width = originalSize.width;
        this._originalSizeInPixels.height = originalSize.height;
        _sizePixelsToPointsOut(originalSize, this._originalSize);
        this._rotated = rotated;
        return true;
    }
});

EventHelper.prototype.apply(SpriteFrame.prototype);

/**
 * <p>
 *    Create a SpriteFrame with a texture filename, rect, rotated, offset and originalSize in pixels.<br/>
 *    The originalSize is the size in pixels of the frame before being trimmed.
 * </p>
 * @deprecated since v3.0, please use new construction instead
 * @see SpriteFrame
 * @param filename - * @param rect - if parameters' length equal 2, rect in points, else rect in pixels
 * @param rotated - * @param offset - * @param originalSize - * @returns {SpriteFrame}
 */
SpriteFrame.create = function (filename: any, rect: any, rotated: any, offset: any, originalSize: any) {
    return new SpriteFrame(filename, rect, rotated, offset, originalSize);
};

/**
 * @deprecated since v3.0, please use new construction instead
 * @see SpriteFrame
 * @function
 */
SpriteFrame.createWithTexture = SpriteFrame.create;

SpriteFrame._frameWithTextureForCanvas = function (texture: any, rect: any, rotated: any, offset: any, originalSize: any) {
    var spriteFrame = new SpriteFrame();
    spriteFrame._texture = texture;
    spriteFrame._rectInPixels = rect;
    spriteFrame._rect = rectPixelsToPoints(rect);
    spriteFrame._offsetInPixels.x = offset.x;
    spriteFrame._offsetInPixels.y = offset.y;
    _pointPixelsToPointsOut(spriteFrame._offsetInPixels, spriteFrame._offset);
    spriteFrame._originalSizeInPixels.width = originalSize.width;
    spriteFrame._originalSizeInPixels.height = originalSize.height;
    _sizePixelsToPointsOut(spriteFrame._originalSizeInPixels, spriteFrame._originalSize);
    spriteFrame._rotated = rotated;
    return spriteFrame;
};
