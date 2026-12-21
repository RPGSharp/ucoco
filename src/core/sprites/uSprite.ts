import { rect as _uRect, size as _uSize } from '../cocoa/uGeometry.js'
import { setClass } from '../../RuntimeState.js'
import './SpritesPropertyDefine.js'
export let Sprite: any
import { Node } from '../base-nodes/uNode.js'
import { p } from '../cocoa/uGeometry.js'
import { BLEND_SRC } from '../platform/uMacro.js'
import { BLEND_DST } from '../platform/uMacro.js'
import { assert } from '../../RuntimeState.js'
import { _LogInfos } from '../../components/uDebugger.js'
import { spriteFrameCache } from './uSpriteFrameCache.js'
import { animationCache } from './uAnimationCache.js'
import { log } from '../../components/uDebugger.js'
import { Texture2D } from '../textures/uTexture2D.js'
import { SpriteFrame } from './uSpriteFrame.js'
import { textureCache } from '../textures/uTextureCache.js'
import { rectPointsToPixels } from '../platform/uMacro.js'
import { pointPointsToPixels } from '../platform/uMacro.js'
import { sizePointsToPixels } from '../platform/uMacro.js'
import { _renderType } from '../../components/uBoot.js'
import { game } from '../../components/uBoot.js'
import { EventHelper } from '../event-manager/uEventHelper.js'
import { isFunction } from '../../RuntimeState.js'
import { _tmp } from '../platform/uCommon.js'
/**
 * <p>Sprite is a 2d image ( http://en.wikipedia.org/wiki/Sprite_(computer_graphics) )  <br/>
 *
 * Sprite can be created with an image, or with a sub-rectangle of an image.  <br/>
 *
 * If the parent or any of its ancestors is a SpriteBatchNode then the following features/limitations are valid   <br/>
 *    - Features when the parent is a BatchNode: <br/>
 *        - MUCH faster rendering, specially if the SpriteBatchNode has many children. All the children will be drawn in a single batch.  <br/>
 *
 *    - Limitations   <br/>
 *        - Camera is not supported yet (eg: CCOrbitCamera action doesn't work)  <br/>
 *        - GridBase actions are not supported (eg: CCLens, CCRipple, CCTwirl) <br/>
 *        - The Alias/Antialias property belongs to CCSpriteBatchNode, so you can't individually set the aliased property.  <br/>
 *        - The Blending function property belongs to CCSpriteBatchNode, so you can't individually set the blending function property. <br/>
 *        - Parallax scroller is not supported, but can be simulated with a "proxy" sprite.        <br/>
 *
 *  If the parent is an standard Node, then Sprite behaves like any other Node:      <br/>
 *    - It supports blending functions    <br/>
 *    - It supports aliasing / antialiasing    <br/>
 *    - But the rendering will be slower: 1 draw per children.   <br/>
 *
 * The default anchorPoint in Sprite is (0.5, 0.5). </p>
 * @class * @extends Node
 *
 * @param fileName - The string which indicates a path to image file, e.g., "scene1/monster.png".
 * @param {Rect} [rect]  Only the contents inside rect of pszFileName's texture will be applied for this sprite.
 * @param {Boolean} [rotated] Whether or not the texture rectangle is rotated.
 * @example
 *
 * 1.Create a sprite with image path and rect
 * var sprite1 = new Sprite("res/HelloHTML5World.png");
 * var sprite2 = new Sprite("res/HelloHTML5World.png",rect(0,0,480,320));
 *
 * 2.Create a sprite with a sprite frame name. Must add "#" before frame name.
 * var sprite = new Sprite('#grossini_dance_01.png');
 *
 * 3.Create a sprite with a sprite frame
 * var spriteFrame = spriteFrameCache.getSpriteFrame("grossini_dance_01.png");
 * var sprite = new Sprite(spriteFrame);
 *
 * 4.Create a sprite with an existing texture contained in a CCTexture2D object
 *      After creation, the rect will be the size of the texture, and the offset will be (0,0).
 * var texture = textureCache.addImage("HelloHTML5World.png");
 * var sprite1 = new Sprite(texture);
 * var sprite2 = new Sprite(texture, rect(0,0,480,320));
 *
 * @property dirty - - Indicates whether the sprite needs to be updated.
 * @property flippedX - - Indicates whether or not the sprite is flipped on x axis.
 * @property flippedY - - Indicates whether or not the sprite is flipped on y axis.
 * @property offsetX - - <@readonly> The offset position on x axis of the sprite in texture. Calculated automatically by editors like Zwoptex.
 * @property offsetY - - <@readonly> The offset position on x axis of the sprite in texture. Calculated automatically by editors like Zwoptex.
 * @property atlasIndex - - The index used on the TextureAtlas.
 * @property texture - - Texture used to render the sprite.
 * @property textureRectRotated - - <@readonly> Indicate whether the texture rectangle is rotated.
 * @property textureAtlas - - The weak reference of the TextureAtlas when the sprite is rendered using via SpriteBatchNode.
 * @property batchNode - - The batch node object if this sprite is rendered by SpriteBatchNode.
 * @property quad - - <@readonly> The quad (tex coords, vertex coords and color) information.
 */
Sprite = Node.extend(/** @lends Sprite# */{
    dirty: false,
    atlasIndex: 0,
    textureAtlas: null,

    _batchNode: null,
    _recursiveDirty: null, //Whether all of the sprite's children needs to be updated
    _hasChildren: null, //Whether the sprite contains children
    _shouldBeHidden: false, //should not be drawn because one of the ancestors is not visible
    _transformToBatch: null,

    //
    // Data used when the sprite is self-rendered
    //
    _blendFunc: null, //It's required for CCTextureProtocol inheritance
    _texture: null, //Texture2D object that is used to render the sprite

    //
    // Shared data
    //
    // texture
    _rect: null, //Rectangle of Texture2D
    _rectRotated: false, //Whether the texture is rotated

    // Offset Position (used by Zwoptex)
    _offsetPosition: null, // absolute
    _unflippedOffsetPositionFromCenter: null,

    _opacityModifyRGB: false,

    // image is flipped
    _flippedX: false, //Whether the sprite is flipped horizontally or not.
    _flippedY: false, //Whether the sprite is flipped vertically or not.

    _textureLoaded: false,
    _className: "Sprite",

    ctor: function (fileName: any, rect: any, rotated: any) {
        var self = this;
        Node.prototype.ctor.call(self);
        // default transform anchor: center
        this.setAnchorPoint(0.5, 0.5);

        self._loader = new Sprite.LoadManager();
        self._shouldBeHidden = false;
        self._offsetPosition = p(0, 0);
        self._unflippedOffsetPositionFromCenter = p(0, 0);
        self._blendFunc = {src: BLEND_SRC, dst: BLEND_DST};
        self._rect = _uRect(0, 0, 0, 0);

        self._softInit(fileName, rect, rotated);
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
     * Returns whether or not the Sprite needs to be updated in the Atlas
     * @returns {Boolean} True if the sprite needs to be updated in the Atlas, false otherwise.
     */
    isDirty: function () {
        return this.dirty;
    },

    /**
     * Makes the sprite to be updated in the Atlas.
     * @param bDirty - */
    setDirty: function (bDirty: any) {
        this.dirty = bDirty;
    },

    /**
     * Returns whether or not the texture rectangle is rotated.
     * @returns {Boolean}
     */
    isTextureRectRotated: function () {
        return this._rectRotated;
    },

    /**
     * Returns the index used on the TextureAtlas.
     * @returns {Number}
     */
    getAtlasIndex: function () {
        return this.atlasIndex;
    },

    /**
     * Sets the index used on the TextureAtlas.
     * @warning Don't modify this value unless you know what you are doing
     * @param atlasIndex - */
    setAtlasIndex: function (atlasIndex: any) {
        this.atlasIndex = atlasIndex;
    },

    /**
     * Returns the rect of the Sprite in points
     * @returns {Rect}
     */
    getTextureRect: function () {
        return _uRect(this._rect);
    },

    /**
     * Returns the weak reference of the TextureAtlas when the sprite is rendered using via SpriteBatchNode
     * @returns {TextureAtlas}
     */
    getTextureAtlas: function () {
        return this.textureAtlas;
    },

    /**
     * Sets the weak reference of the TextureAtlas when the sprite is rendered using via SpriteBatchNode
     * @param textureAtlas - */
    setTextureAtlas: function (textureAtlas: any) {
        this.textureAtlas = textureAtlas;
    },

    /**
     * Returns the offset position of the sprite. Calculated automatically by editors like Zwoptex.
     * @returns {Point}
     */
    getOffsetPosition: function () {
        return p(this._offsetPosition);
    },

    _getOffsetX: function () {
        return this._offsetPosition.x;
    },
    _getOffsetY: function () {
        return this._offsetPosition.y;
    },

    /**
     * Returns the blend function
     * @returns {BlendFunc}
     */
    getBlendFunc: function () {
        return this._blendFunc;
    },

    /**
     * Initializes a sprite with a SpriteFrame. The texture and rect in SpriteFrame will be applied on this sprite.<br/>
     * Please pass parameters to the constructor to initialize the sprite, do not call this function yourself,
     * @param spriteFrame - A CCSpriteFrame object. It should includes a valid texture and a rect
     * @returns {Boolean}  true if the sprite is initialized properly, false otherwise.
     */
    initWithSpriteFrame: function (spriteFrame: any) {
        assert(spriteFrame, _LogInfos.Sprite_initWithSpriteFrame);
        return this.setSpriteFrame(spriteFrame);
    },

    /**
     * Initializes a sprite with a sprite frame name. <br/>
     * A SpriteFrame will be fetched from the SpriteFrameCache by name.  <br/>
     * If the SpriteFrame doesn't exist it will raise an exception. <br/>
     * Please pass parameters to the constructor to initialize the sprite, do not call this function yourself.
     * @param spriteFrameName - A key string that can fected a valid SpriteFrame from SpriteFrameCache
     * @returns {Boolean} true if the sprite is initialized properly, false otherwise.
     * @example
     * var sprite = new Sprite();
     * sprite.initWithSpriteFrameName("grossini_dance_01.png");
     */
    initWithSpriteFrameName: function (spriteFrameName: any) {
        assert(spriteFrameName, _LogInfos.Sprite_initWithSpriteFrameName);
        var frame = spriteFrameCache.getSpriteFrame(spriteFrameName);
        assert(frame, spriteFrameName + _LogInfos.Sprite_initWithSpriteFrameName1);
        return this.initWithSpriteFrame(frame);
    },

    /**
     * Tell the sprite to use batch node render.
     * @param batchNode - */
    useBatchNode: function (batchNode: any) {
    },

    /**
     * <p>
     *    set the vertex rect.<br/>
     *    It will be called internally by setTextureRect.                           <br/>
     *    Useful if you want to create 2x images from SD images in Retina Display.  <br/>
     *    Do not call it manually. Use setTextureRect instead.  <br/>
     *    (override this method to generate "double scale" sprites)
     * </p>
     * @param rect - */
    setVertexRect: function (rect: any) {
        var locRect = this._rect;
        locRect.x = rect.x;
        locRect.y = rect.y;
        locRect.width = rect.width;
        locRect.height = rect.height;
        this._renderCmd.setDirtyFlag(Node._dirtyFlags.transformDirty);
    },

    //
    // Node property overloads
    //

    /**
     * Sets whether the sprite should be flipped horizontally or not.
     * @param flippedX - true if the sprite should be flipped horizontally, false otherwise.
     */
    setFlippedX: function (flippedX: any) {
        if (this._flippedX !== flippedX) {
            this._flippedX = flippedX;
            this.setTextureRect(this._rect, this._rectRotated, this._contentSize);
            this.setNodeDirty(true);
        }
    },

    /**
     * Sets whether the sprite should be flipped vertically or not.
     * @param flippedY - true if the sprite should be flipped vertically, false otherwise.
     */
    setFlippedY: function (flippedY: any) {
        if (this._flippedY !== flippedY) {
            this._flippedY = flippedY;
            this.setTextureRect(this._rect, this._rectRotated, this._contentSize);
            this.setNodeDirty(true);
        }
    },

    /**
     * <p>
     * Returns the flag which indicates whether the sprite is flipped horizontally or not.                      <br/>
     *                                                                                                              <br/>
     * It only flips the texture of the sprite, and not the texture of the sprite's children.                       <br/>
     * Also, flipping the texture doesn't alter the anchorPoint.                                                    <br/>
     * If you want to flip the anchorPoint too, and/or to flip the children too use:                                <br/>
     *      sprite.setScaleX(sprite.getScaleX() * -1);  <p/>
     * @returns {Boolean} true if the sprite is flipped horizontally, false otherwise.
     */
    isFlippedX: function () {
        return this._flippedX;
    },

    /**
     * <p>
     *     Return the flag which indicates whether the sprite is flipped vertically or not.                         <br/>
     *                                                                                                              <br/>
     *      It only flips the texture of the sprite, and not the texture of the sprite's children.                  <br/>
     *      Also, flipping the texture doesn't alter the anchorPoint.                                               <br/>
     *      If you want to flip the anchorPoint too, and/or to flip the children too use:                           <br/>
     *         sprite.setScaleY(sprite.getScaleY() * -1); <p/>
     * @returns {Boolean} true if the sprite is flipped vertically, false otherwise.
     */
    isFlippedY: function () {
        return this._flippedY;
    },

    //
    // RGBA protocol
    //
    /**
     * Sets whether opacity modify color or not.
     * @function
     * @param modify - */
    setOpacityModifyRGB: function (modify: any) {
        if (this._opacityModifyRGB !== modify) {
            this._opacityModifyRGB = modify;
            this._renderCmd._setColorDirty();
        }
    },

    /**
     * Returns whether opacity modify color or not.
     * @returns {Boolean}
     */
    isOpacityModifyRGB: function () {
        return this._opacityModifyRGB;
    },

    // Animation

    /**
     * Changes the display frame with animation name and index.<br/>
     * The animation name will be get from the CCAnimationCache
     * @param animationName - * @param frameIndex - */
    setDisplayFrameWithAnimationName: function (animationName: any, frameIndex: any) {
        assert(animationName, _LogInfos.Sprite_setDisplayFrameWithAnimationName_3);

        var cache = animationCache.getAnimation(animationName);
        if (!cache) {
            log(_LogInfos.Sprite_setDisplayFrameWithAnimationName);
            return;
        }
        var animFrame = cache.getFrames()[frameIndex];
        if (!animFrame) {
            log(_LogInfos.Sprite_setDisplayFrameWithAnimationName_2);
            return;
        }
        this.setSpriteFrame(animFrame.getSpriteFrame());
    },

    /**
     * Returns the batch node object if this sprite is rendered by SpriteBatchNode
     * @returns {SpriteBatchNode|null} The SpriteBatchNode object if this sprite is rendered by SpriteBatchNode, null if the sprite isn't used batch node.
     */
    getBatchNode: function () {
        return this._batchNode;
    },

    // CCTextureProtocol
    /**
     * Returns the texture of the sprite node
     * @returns {Texture2D}
     */
    getTexture: function () {
        return this._texture;
    },

    _softInit: function (fileName: any, rect: any, rotated: any) {
        if (fileName === undefined)
            Sprite.prototype.init.call(this);
        else if (typeof fileName === 'string') {
            if (fileName[0] === "#") {
                // Init with a sprite frame name
                var frameName = fileName.substr(1, fileName.length - 1);
                var spriteFrame = spriteFrameCache.getSpriteFrame(frameName);
                if (spriteFrame)
                    this.initWithSpriteFrame(spriteFrame);
                else
                    log("%s does not exist", fileName);
            } else {
                // Init  with filename and rect
                Sprite.prototype.init.call(this, fileName, rect);
            }
        } else if (typeof fileName === "object") {
            if (fileName instanceof Texture2D) {
                // Init  with texture and rect
                this.initWithTexture(fileName, rect, rotated);
            } else if (fileName instanceof SpriteFrame) {
                // Init with a sprite frame
                this.initWithSpriteFrame(fileName);
            } else if ((fileName instanceof HTMLImageElement) || (fileName instanceof HTMLCanvasElement)) {
                // Init with a canvas or image element
                var texture2d = new Texture2D();
                texture2d.initWithElement(fileName);
                texture2d.handleLoadedTexture();
                this.initWithTexture(texture2d);
            }
        }
    },

    /**
     * Returns the quad (tex coords, vertex coords and color) information.
     * @returns {V3F_C4B_T2F_Quad|null} Returns a V3F_C4B_T2F_Quad object when render mode is WebGL, returns null when render mode is Canvas.
     */
    getQuad: function () {
        return null;
    },

    /**
     * conforms to TextureProtocol protocol
     * @function
     * @param src - * @param dst - */
    setBlendFunc: function (src: any, dst: any) {
        var locBlendFunc = this._blendFunc;
        if (dst === undefined) {
            locBlendFunc.src = src.src;
            locBlendFunc.dst = src.dst;
        } else {
            locBlendFunc.src = src;
            locBlendFunc.dst = dst;
        }
        this._renderCmd.updateBlendFunc(locBlendFunc);
    },

    /**
     * Initializes an empty sprite with nothing init.<br/>
     * Please pass parameters to the constructor to initialize the sprite, do not call this function yourself.
     * @function
     * @returns {Boolean}
     */
    init: function () {
        var _t = this;
        if (arguments.length > 0)
            return _t.initWithFile(arguments[0], arguments[1]);

        Node.prototype.init.call(_t);
        _t.dirty = _t._recursiveDirty = false;

        _t._blendFunc.src = BLEND_SRC;
        _t._blendFunc.dst = BLEND_DST;

        _t.texture = null;
        _t._flippedX = _t._flippedY = false;

        // default transform anchor: center
        _t.anchorX = 0.5;
        _t.anchorY = 0.5;

        // zwoptex default values
        _t._offsetPosition.x = 0;
        _t._offsetPosition.y = 0;
        _t._hasChildren = false;

        // updated in "useSelfRender"
        // Atlas: TexCoords
        _t.setTextureRect(_uRect(0, 0, 0, 0), false, _uSize(0, 0));
        return true;
    },

    /**
     * <p>
     *     Initializes a sprite with an image filename.<br/>
     *
     *     This method will find pszFilename from local file system, load its content to CCTexture2D,<br/>
     *     then use CCTexture2D to create a sprite.<br/>
     *     After initialization, the rect used will be the size of the image. The offset will be (0,0).<br/>
     *     Please pass parameters to the constructor to initialize the sprite, do not call this function yourself.
     * </p>
     * @param filename - The path to an image file in local file system
     * @param rect - The rectangle assigned the content area from texture.
     * @returns {Boolean} true if the sprite is initialized properly, false otherwise.
     */
    initWithFile: function (this: any, filename: any, rect: any) {
        assert(filename, _LogInfos.Sprite_initWithFile);

        var tex = textureCache.getTextureForKey(filename);
        if (!tex) {
            tex = textureCache.addImage(filename);
        }

        if (!tex.isLoaded()) {
            this._loader.clear();
            this._loader.once(tex, function (this: any, ) {
                this.initWithFile(filename, rect);
                this.dispatchEvent("load");
            }, this);
            return false;
        }

        if (!rect) {
            var size = tex.getContentSize();
            rect = _uRect(0, 0, size.width, size.height);
        }
        return this.initWithTexture(tex, rect);
    },

    /**
     * Initializes a sprite with a texture and a rect in points, optionally rotated.  <br/>
     * After initialization, the rect used will be the size of the texture, and the offset will be (0,0).<br/>
     * Please pass parameters to the constructor to initialize the sprite, do not call this function yourself.
     * @function
     * @param texture - A pointer to an existing CCTexture2D object. You can use a CCTexture2D object for many sprites.
     * @param {Rect} [rect] Only the contents inside rect of this texture will be applied for this sprite.
     * @param {Boolean} [rotated] Whether or not the texture rectangle is rotated.
     * @param {Boolean} [counterclockwise=true] Whether or not the texture rectangle rotation is counterclockwise (texture package is counterclockwise, spine is clockwise).
     * @returns {Boolean} true if the sprite is initialized properly, false otherwise.
     */
    initWithTexture: function (this: any, texture: any, rect: any, rotated: any, counterclockwise: any) {
        var _t = this;
        assert(arguments.length !== 0, _LogInfos.CCSpriteBatchNode_initWithTexture);
        this._loader.clear();

        _t._textureLoaded = texture.isLoaded();
        if (!_t._textureLoaded) {
            this._loader.once(texture, function (this: any, ) {
                this.initWithTexture(texture, rect, rotated, counterclockwise);
                this.dispatchEvent("load");
            }, this);
            return false;
        }

        rotated = rotated || false;
        texture = this._renderCmd._handleTextureForRotatedTexture(texture, rect, rotated, counterclockwise);

        if (!Node.prototype.init.call(_t))
            return false;

        _t._batchNode = null;
        _t._recursiveDirty = false;
        _t.dirty = false;
        _t._opacityModifyRGB = true;

        _t._blendFunc.src = BLEND_SRC;
        _t._blendFunc.dst = BLEND_DST;

        _t._flippedX = _t._flippedY = false;

        // zwoptex default values
        _t._offsetPosition.x = 0;
        _t._offsetPosition.y = 0;
        _t._hasChildren = false;

        _t._rectRotated = rotated;
        if (rect) {
            _t._rect.x = rect.x;
            _t._rect.y = rect.y;
            _t._rect.width = rect.width;
            _t._rect.height = rect.height;
        }

        if (!rect)
            rect = _uRect(0, 0, texture.width, texture.height);

        this._renderCmd._checkTextureBoundary(texture, rect, rotated);

        _t.setTexture(texture);
        _t.setTextureRect(rect, rotated);

        // by default use "Self Render".
        // if the sprite is added to a batchnode, then it will automatically switch to "batchnode Render"
        _t.setBatchNode(null);
        return true;
    },

    /**
     * Updates the texture rect of the CCSprite in points.
     * @function
     * @param rect - a rect of texture
     * @param {Boolean} [rotated] Whether or not the texture is rotated
     * @param {Size} [untrimmedSize] The original pixels size of the texture
     * @param {Boolean} [needConvert] contentScaleFactor switch
     */
    setTextureRect: function (rect: any, rotated: any, untrimmedSize: any, needConvert: any) {
        var _t = this;
        _t._rectRotated = rotated || false;
        _t.setContentSize(untrimmedSize || rect);

        _t.setVertexRect(rect);
        _t._renderCmd._setTextureCoords(rect, needConvert);

        var relativeOffsetX = _t._unflippedOffsetPositionFromCenter.x, relativeOffsetY = _t._unflippedOffsetPositionFromCenter.y;
        if (_t._flippedX)
            relativeOffsetX = -relativeOffsetX;
        if (_t._flippedY)
            relativeOffsetY = -relativeOffsetY;
        var locRect = _t._rect;
        _t._offsetPosition.x = relativeOffsetX + (_t._contentSize.width - locRect.width) / 2;
        _t._offsetPosition.y = relativeOffsetY + (_t._contentSize.height - locRect.height) / 2;
    },

    // BatchNode methods

    /**
     * Add child to sprite (override Node)
     * @function
     * @param child - * @param localZOrder - child's zOrder
     * @param {number|String} [tag] child's tag
     * @override
     */
    addChild: function (child: any, localZOrder: any, tag: any) {
        assert(child, _LogInfos.CCSpriteBatchNode_addChild_2);

        if (localZOrder == null)
            localZOrder = child._localZOrder;
        if (tag == null)
            tag = child.tag;

        if (this._renderCmd._setBatchNodeForAddChild(child)) {
            //Node already sets isReorderChildDirty_ so this needs to be after batchNode check
            Node.prototype.addChild.call(this, child, localZOrder, tag);
            this._hasChildren = true;
        }
    },

    // Frames
    /**
     * Sets a new sprite frame to the sprite.
     * @function
     * @param newFrame - */
    setSpriteFrame: function (this: any, newFrame: any) {
        var _t = this;
        if (typeof newFrame === 'string') {
            newFrame = spriteFrameCache.getSpriteFrame(newFrame);
            assert(newFrame, _LogInfos.Sprite_setSpriteFrame);
        }
        this._loader.clear();

        this.setNodeDirty(true);

        // update rect
        var pNewTexture = newFrame.getTexture();
        _t._textureLoaded = newFrame.textureLoaded();
        this._loader.clear();
        if (!_t._textureLoaded) {
            this._loader.once(pNewTexture, function (this: any, ) {
                this.setSpriteFrame(newFrame);
                this.dispatchEvent("load");
            }, this);
            return false;
        }

        var frameOffset = newFrame.getOffset();
        _t._unflippedOffsetPositionFromCenter.x = frameOffset.x;
        _t._unflippedOffsetPositionFromCenter.y = frameOffset.y;

        if (pNewTexture !== _t._texture) {
            this._renderCmd._setTexture(pNewTexture);
            _t.setColor(_t._realColor);
        }
        _t.setTextureRect(newFrame.getRect(), newFrame.isRotated(), newFrame.getOriginalSize());
    },

    /**
     * Sets a new display frame to the sprite.
     * @param newFrame - * @deprecated
     */
    setDisplayFrame: function (newFrame: any) {
        log(_LogInfos.Sprite_setDisplayFrame);
        this.setSpriteFrame(newFrame);
    },

    /**
     * Returns whether or not a SpriteFrame is being displayed
     * @function
     * @param frame - * @returns {Boolean}
     */
    isFrameDisplayed: function (frame: any) {
        return this._renderCmd.isFrameDisplayed(frame);
    },

    /**
     * Returns the current displayed frame.
     * @deprecated since 3.4, please use getSpriteFrame instead
     * @returns {SpriteFrame}
     */
    displayFrame: function () {
        return this.getSpriteFrame();
    },

    /**
     * Returns the current displayed frame.
     * @returns {SpriteFrame}
     */
    getSpriteFrame: function () {
        return new SpriteFrame(this._texture,
            rectPointsToPixels(this._rect),
            this._rectRotated,
            pointPointsToPixels(this._unflippedOffsetPositionFromCenter),
            sizePointsToPixels(this._contentSize));
    },

    /**
     * Sets the batch node to sprite
     * @function
     * @param spriteBatchNode - * @example
     *  var batch = new SpriteBatchNode("Images/grossini_dance_atlas.png", 15);
     *  var sprite = new Sprite(batch.texture, rect(0, 0, 57, 57));
     *  batch.addChild(sprite);
     *  layer.addChild(batch);
     */
    setBatchNode: function (spriteBatchNode: any) {
    },

    // CCTextureProtocol
    /**
     * Sets the texture of sprite
     * @function
     * @param texture - */
    setTexture: function (this: any, texture: any) {
        if (!texture)
            return this._renderCmd._setTexture(null);

        //CCSprite.cpp 327 and 338
        var isFileName = (typeof texture === 'string');

        if (isFileName)
            texture = textureCache.addImage(texture);

        this._loader.clear();
        if (!texture._textureLoaded) {
            // wait for the load to be set again
            this._loader.once(texture, function (this: any, ) {
                this.setTexture(texture);
                this.dispatchEvent("load");
            }, this);
            return false;
        }

        this._renderCmd._setTexture(texture);
        if (isFileName)
            this._changeRectWithTexture(texture);
        this.setColor(this._realColor);
        this._textureLoaded = true;
    },

    _changeRectWithTexture: function (texture: any) {
        var contentSize = texture._contentSize;
        var rect = _uRect(
            0, 0,
            contentSize.width, contentSize.height
        );
        this.setTextureRect(rect);
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_CANVAS)
            return new Sprite.CanvasRenderCmd(this);
        else
            return new Sprite.WebGLRenderCmd(this);
    }
});

setClass('Sprite', Sprite)

/**
 * Create a sprite with image path or frame name or texture or spriteFrame.
 * @deprecated since v3.0, please use new construction instead
 * @see Sprite
 * @param fileName - The string which indicates a path to image file, e.g., "scene1/monster.png".
 * @param rect - Only the contents inside rect of pszFileName's texture will be applied for this sprite.
 * @param {Boolean} [rotated] Whether or not the texture rectangle is rotated.
 * @returns {Sprite} A valid sprite object
 */
Sprite.create = function (fileName: any, rect: any, rotated: any) {
    return new Sprite(fileName, rect, rotated);
};

/**
 * @deprecated since v3.0, please use new construction instead
 * @see Sprite
 * @function
 */
Sprite.createWithTexture = Sprite.create;

/**
 * @deprecated since v3.0, please use new construction instead
 * @see Sprite
 * @function
 */
Sprite.createWithSpriteFrameName = Sprite.create;

/**
 * @deprecated since v3.0, please use new construction instead
 * @see Sprite
 * @function
 */
Sprite.createWithSpriteFrame = Sprite.create;
/**
 * Sprite invalid index on the SpriteBatchNode
 * @constant
 * @type {Number}
 */
Sprite.INDEX_NOT_INITIALIZED = -1;

EventHelper.prototype.apply(Sprite.prototype);

assert(isFunction(_tmp.PrototypeSprite), _LogInfos.MissingFile, "SpritesPropertyDefine.js");
_tmp.PrototypeSprite!();
delete _tmp.PrototypeSprite;

(function () {
    var manager = Sprite.LoadManager = function () {
        this.list = [];
    };

    manager.prototype.add = function (source: any, callback: any, target: any) {
        if (!source || !source.addEventListener) return;
        source.addEventListener('load', callback, target);
        this.list.push({
            source: source,
            listener: callback,
            target: target
        });
    };
    manager.prototype.once = function (source: any, callback: any, target: any) {
        if (!source || !source.addEventListener) return;
        var tmpCallback = function (event: any) {
            source.removeEventListener('load', tmpCallback, target);
            callback.call(target, event);
        };
        source.addEventListener('load', tmpCallback, target);
        this.list.push({
            source: source,
            listener: tmpCallback,
            target: target
        });
    };
    manager.prototype.clear = function () {
        while (this.list.length > 0) {
            var item = this.list.pop();
            item.source.removeEventListener('load', item.listener, item.target);
        }
    };
})();
