import { renderer } from '../components/uBoot.js'
export let IMAGE_FORMAT_JPEG: any
export let IMAGE_FORMAT_PNG: any
export let IMAGE_FORMAT_RAWDATA: any
export let NextPOT: any
export let RenderTexture: any
import { Node } from '../core/base-nodes/uNode.js'
import { Texture2D } from '../core/textures/uTexture2D.js'
import { Color } from '../core/platform/uTypes.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { _renderContext } from '../components/uBoot.js'
import { log } from '../components/uDebugger.js'
import { defineGetterSetter } from '../core/platform/uClass.js'
/**
 * enum for jpg
 * @constant
 * @type Number
 */
IMAGE_FORMAT_JPEG = 0;
/**
 * enum for png
 * @constant
 * @type Number
 */
IMAGE_FORMAT_PNG = 1;
/**
 * enum for raw
 * @constant
 * @type Number
 */
IMAGE_FORMAT_RAWDATA = 9;

/**
 * @param x - * @returns {Number}
 * Constructor
 */
NextPOT = function (x: any) {
    x = x - 1;
    x = x | (x >> 1);
    x = x | (x >> 2);
    x = x | (x >> 4);
    x = x | (x >> 8);
    x = x | (x >> 16);
    return x + 1;
};

/**
 * RenderTexture is a generic rendering target. To render things into it,<br/>
 * simply construct a render target, call begin on it, call visit on any cocos<br/>
 * scenes or objects to render them, and call end. For convenience, render texture<br/>
 * adds a sprite as it's display child with the results, so you can simply add<br/>
 * the render texture to your scene and treat it like any other CocosNode.<br/>
 * There are also functions for saving the render texture to disk in PNG or JPG format.
 * @class * @extends Node
 *
 * @property sprite - - The sprite.
 * @property clearFlags - - Code for "auto" update.
 * @property clearDepthVal - - Clear depth value.
 * @property autoDraw - - Indicate auto draw mode activate or not.
 * @property clearStencilVal - - Clear stencil value.
 * @property clearColorVal - - Clear color value, valid only when "autoDraw" is true.
 */
RenderTexture = Node.extend(/** @lends RenderTexture# */{
    sprite: null,

    //
    // <p>Code for "auto" update<br/>
    // Valid flags: GL_COLOR_BUFFER_BIT, GL_DEPTH_BUFFER_BIT, GL_STENCIL_BUFFER_BIT.<br/>
    // They can be OR'ed. Valid when "autoDraw is YES.</p>
    // @public
    //
    clearFlags: 0,

    clearDepthVal: 0,
    autoDraw: false,

    _texture: null,
    _pixelFormat: 0,

    clearStencilVal: 0,
    _clearColor: null,

    _className: "RenderTexture",

    /**
     * creates a RenderTexture object with width and height in Points and a pixel format, only RGB and RGBA formats are valid
     * Constructor of RenderTexture for Canvas
     * @param width - * @param height - * @param format - * @param depthStencilFormat - * @example
     * // Example
     * var rt = new RenderTexture(width, height, format, depthStencilFormat)
     * @function
     */
    ctor: function (width: any, height: any, format: any, depthStencilFormat: any) {
        Node.prototype.ctor.call(this);
        this._cascadeColorEnabled = true;
        this._cascadeOpacityEnabled = true;
        this._pixelFormat = Texture2D.PIXEL_FORMAT_RGBA8888;
        this._clearColor = new Color(0, 0, 0, 255);

        if (width !== undefined && height !== undefined) {
            format = format || Texture2D.PIXEL_FORMAT_RGBA8888;
            depthStencilFormat = depthStencilFormat || 0;
            this.initWithWidthAndHeight(width, height, format, depthStencilFormat);
        }
        this.setAnchorPoint(0, 0);
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_CANVAS)
            return new RenderTexture.CanvasRenderCmd(this);
        else
            return new RenderTexture.WebGLRenderCmd(this);
    },

    visit: function (parent: any) {
        var cmd = this._renderCmd, parentCmd = parent ? parent._renderCmd : null;

        // quick return if not visible
        if (!this._visible) {
            cmd._propagateFlagsDown(parentCmd);
            return;
        }
cmd.visit(parentCmd);
        renderer.pushRenderCommand(cmd);
        this.sprite.visit(this);
        cmd._dirtyFlag = 0;
    },

    /**
     * Clear RenderTexture.
     * @function
     */
    cleanup: function () {
        Node.prototype.onExit.call(this);
        this._renderCmd.cleanup();
    },

    /**
     * Gets the sprite
     * @returns {Sprite}
     */
    getSprite: function () {
        return this.sprite;
    },

    /**
     * Set the sprite
     * @param sprite - */
    setSprite: function (sprite: any) {
        this.sprite = sprite;
    },

    /**
     * Used for grab part of screen to a texture.
     * @param rtBegin - * @param fullRect - * @param fullViewport - */
    setVirtualViewport: function (rtBegin: any, fullRect: any, fullViewport: any) {
        this._renderCmd.setVirtualViewport(rtBegin, fullRect, fullViewport);
    },

    /**
     * Initializes the instance of RenderTexture
     * @function
     * @param width - * @param height - * @param {IMAGE_FORMAT_JPEG|IMAGE_FORMAT_PNG|IMAGE_FORMAT_RAWDATA} [format]
     * @param {Number} [depthStencilFormat]
     * @returns {Boolean}
     */
    initWithWidthAndHeight: function (width: any, height: any, format: any, depthStencilFormat: any) {
        return this._renderCmd.initWithWidthAndHeight(width, height, format, depthStencilFormat);
    },

    /**
     * starts grabbing
     * @function
     */
    begin: function () {
        renderer._turnToCacheMode(this.__instanceId);
        this._renderCmd.begin();
    },
    /**
     * starts rendering to the texture while clearing the texture first.<br/>
     * This is more efficient then calling -clear first and then -begin
     * @param r - red 0-255
     * @param g - green 0-255
     * @param b - blue 0-255
     * @param a - alpha 0-255 0 is transparent
     * @param {Number} [depthValue=]
     * @param {Number} [stencilValue=]
     */
    beginWithClear: function (r: any, g: any, b: any, a: any, depthValue: any, stencilValue: any) {
        //todo: only for WebGL?
        var gl = _renderContext;
        depthValue = depthValue || gl.COLOR_BUFFER_BIT;
        stencilValue = stencilValue || (gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        this._beginWithClear(r, g, b, a, depthValue, stencilValue, (gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT));
    },

    _beginWithClear: function (r: any, g: any, b: any, a: any, depthValue: any, stencilValue: any, flags: any) {
        this.begin();
        this._renderCmd._beginWithClear(r, g, b, a, depthValue, stencilValue, flags);
    },

    /**
     * ends grabbing
     * @function
     */
    end: function () {
        this._renderCmd.end();
    },

    /**
     * clears the texture with a color
     * @param r - red 0-255
     * @param g - green 0-255
     * @param b - blue 0-255
     * @param a - alpha 0-255
     */
    clear: function (r: any, g: any, b: any, a: any) {
        this.beginWithClear(r, g, b, a);
        this.end();
    },

    /**
     * clears the texture with rect.
     * @function
     * @param x - * @param y - * @param width - * @param height - */
    clearRect: function (x: any, y: any, width: any, height: any) {
        this._renderCmd.clearRect(x, y, width, height);
    },

    /**
     * clears the texture with a specified depth value
     * @function
     * @param depthValue - */
    clearDepth: function (depthValue: any) {
        this._renderCmd.clearDepth(depthValue);
    },

    /**
     * clears the texture with a specified stencil value
     * @function
     * @param stencilValue - */
    clearStencil: function (stencilValue: any) {
        this._renderCmd.clearStencil(stencilValue);
    },

    /**
     * Valid flags: GL_COLOR_BUFFER_BIT, GL_DEPTH_BUFFER_BIT, GL_STENCIL_BUFFER_BIT. They can be OR'ed. Valid when "autoDraw is YES.
     * @returns {Number}
     */
    getClearFlags: function () {
        return this.clearFlags;
    },

    /**
     * Set the clearFlags
     * @param clearFlags - */
    setClearFlags: function (clearFlags: any) {
        this.clearFlags = clearFlags;
    },

    /**
     * Clear color value. Valid only when "autoDraw" is true.
     * @function
     * @returns {Color}
     */
    getClearColor: function () {
        return this._clearColor;
    },

    /**
     * Set the clear color value. Valid only when "autoDraw" is true.
     * @function
     * @param clearColor - The clear color
     */
    setClearColor: function (clearColor: any) {
        var locClearColor = this._clearColor;
        locClearColor.r = clearColor.r;
        locClearColor.g = clearColor.g;
        locClearColor.b = clearColor.b;
        locClearColor.a = clearColor.a;
        this._renderCmd.updateClearColor(clearColor);
    },

    /**
     * Value for clearDepth. Valid only when autoDraw is true.
     * @returns {Number}
     */
    getClearDepth: function () {
        return this.clearDepthVal;
    },

    /**
     * Set value for clearDepth. Valid only when autoDraw is true.
     * @param clearDepth - */
    setClearDepth: function (clearDepth: any) {
        this.clearDepthVal = clearDepth;
    },

    /**
     * Value for clear Stencil. Valid only when autoDraw is true
     * @returns {Number}
     */
    getClearStencil: function () {
        return this.clearStencilVal;
    },

    /**
     * Set value for clear Stencil. Valid only when autoDraw is true
     * @returns {Number}
     */
    setClearStencil: function (clearStencil: any) {
        this.clearStencilVal = clearStencil;
    },

    /**
     * When enabled, it will render its children into the texture automatically. Disabled by default for compatibility reasons. <br/>
     * Will be enabled in the future.
     * @returns {Boolean}
     */
    isAutoDraw: function () {
        return this.autoDraw;
    },

    /**
     * When enabled, it will render its children into the texture automatically. Disabled by default for compatibility reasons. <br/>
     * Will be enabled in the future.
     * @returns {Boolean}
     */
    setAutoDraw: function (autoDraw: any) {
        this.autoDraw = autoDraw;
    },

    /**
     * saves the texture into a file using JPEG format. The file will be saved in the Documents folder.
     * Returns YES if the operation is successful.
     * (doesn't support in HTML5)
     * @param filePath - * @param format - */
    saveToFile: function (filePath: any, format: any) {
        log("saveToFile isn't supported on Cocos2d-Html5");
    },

    /**
     * creates a new CCImage from with the texture's data. Caller is responsible for releasing it by calling delete.
     * @returns {*}
     */
    createImage: function (flipImage: any) {
        log("saveToFile isn't supported on cocos2d-html5");
        return null;
    },

    /**
     * Listen "come to background" message, and save render texture. It only has effect on Android.
     * @param obj - */
    listenToBackground: function (obj: any) {
    },

    /**
     * Listen "come to foreground" message and restore the frame buffer object. It only has effect on Android.
     * @param obj - */
    listenToForeground: function (obj: any) {
    }
});

var _p = RenderTexture.prototype;
// Extended
/** @expose */
_p.clearColorVal;
defineGetterSetter(_p, "clearColorVal", _p.getClearColor, _p.setClearColor);


/**
 * creates a RenderTexture object with width and height in Points and a pixel format, only RGB and RGBA formats are valid
 * @deprecated since v3.0 please use new RenderTexture() instead.
 * @param width - * @param height - * @param format - * @param depthStencilFormat - * @returns {RenderTexture}
 */
RenderTexture.create = function (width: any, height: any, format: any, depthStencilFormat: any) {
    return new RenderTexture(width, height, format, depthStencilFormat);
};
