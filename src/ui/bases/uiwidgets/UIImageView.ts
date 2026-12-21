import { rect } from '../../../core/cocoa/uGeometry.js'
import { size } from '../../../core/cocoa/uGeometry.js'
import { sizeEqualToSize } from '../../../core/cocoa/uGeometry.js'
import { warn } from '../../../components/uDebugger.js'
import { uUI } from '../system/CocosGUI.js'
/**
 * The ImageView control of Cocos GUI
 * @class * @extends uUI.Widget
 */
uUI.ImageView = uUI.Widget.extend(/** @lends uUI.ImageView# */{
    _scale9Enabled: false,
    _prevIgnoreSize: true,
    _capInsets: null,
    _imageRenderer: null,
    _textureFile: "",
    _imageTexType: uUI.Widget.LOCAL_TEXTURE,
    _imageTextureSize: null,
    _className:"ImageView",
    _imageRendererAdaptDirty: true,

    /**
     * allocates and initializes a uUI.ImageView.
     * Constructor of uUI.ImageView, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param imageFileName - * @param {Number} [texType==uUI.Widget.LOCAL_TEXTURE]
     * @example
     * // example
     * var uiImageView = new uUI.ImageView;
     */
    ctor: function (imageFileName: any, texType: any) {
        this._capInsets = rect(0,0,0,0);
        this._imageTextureSize = size(this._capInsets.width, this._capInsets.height);
        uUI.Widget.prototype.ctor.call(this);
        texType = texType === undefined ? 0 : texType;

        if(imageFileName) {
            this.loadTexture(imageFileName, texType);
        }
        else {
            this._imageTexType = uUI.Widget.LOCAL_TEXTURE;
        }
    },

    _initRenderer: function () {
        this._imageRenderer = new uUI.Scale9Sprite();
        this._imageRenderer.setRenderingType(uUI.Scale9Sprite.RenderingType.SIMPLE);
        this.addProtectedChild(this._imageRenderer, uUI.ImageView.RENDERER_ZORDER, -1);
    },

    /**
     * Loads textures for button.
     * @param fileName - * @param texType - */
    loadTexture: function (fileName: any, texType: any) {
        if (!fileName || (this._textureFile == fileName && this._imageTexType == texType)) {
            return;
        }
        var self = this;
        texType = texType || uUI.Widget.LOCAL_TEXTURE;
        this._textureFile = fileName;
        this._imageTexType = texType;
        var imageRenderer = self._imageRenderer;

        switch (self._imageTexType) {
            case uUI.Widget.LOCAL_TEXTURE:
                if(self._scale9Enabled){
                    imageRenderer.initWithFile(fileName);
                    imageRenderer.setCapInsets(self._capInsets);
                }else{
                    //SetTexture cannot load resource
                    imageRenderer.initWithFile(fileName);
                }
                break;
            case uUI.Widget.PLIST_TEXTURE:
                if(self._scale9Enabled){
                    imageRenderer.initWithSpriteFrameName(fileName);
                    imageRenderer.setCapInsets(self._capInsets);
                }else{
                    //SetTexture cannot load resource
                    imageRenderer.initWithSpriteFrameName(fileName);
                }
                break;
            default:
                break;
        }

        if(!imageRenderer._textureLoaded){
            var handleTextureLoadedEvent = function(){
                imageRenderer.removeEventListener("load", handleTextureLoadedEvent);

                if(!self._ignoreSize && sizeEqualToSize(self._customSize, size(0, 0))) {
                    self._customSize = self._imageRenderer.getContentSize();
                }

                self._imageTextureSize = imageRenderer.getContentSize();

                self._updateChildrenDisplayedRGBA();

                self._updateContentSizeWithTextureSize(self._imageTextureSize);
            };

            imageRenderer.addEventListener("load", handleTextureLoadedEvent);
        }

        if(!this._ignoreSize && sizeEqualToSize(this._customSize, size(0, 0))) {
            this._customSize = this._imageRenderer.getContentSize();
        }

        self._imageTextureSize = imageRenderer.getContentSize();

        this._updateChildrenDisplayedRGBA();

        self._updateContentSizeWithTextureSize(self._imageTextureSize);
        self._imageRendererAdaptDirty = true;
        self._findLayout();

    },

    /**
     * Sets texture rect
     * @param rect - */
    setTextureRect: function () {
        warn('ImageView.setTextureRect  is deprecated!');
    },

    /**
     * Sets if button is using scale9 renderer.
     * @param able - */
    setScale9Enabled: function (able: any) {
        if (this._scale9Enabled === able)
            return;

        this._scale9Enabled = able;

        if (this._scale9Enabled) {
            this._imageRenderer.setRenderingType(uUI.Scale9Sprite.RenderingType.SLICED);
        } else {
            this._imageRenderer.setRenderingType(uUI.Scale9Sprite.RenderingType.SIMPLE);
        }

        if (this._scale9Enabled) {
            var ignoreBefore = this._ignoreSize;
            this.ignoreContentAdaptWithSize(false);
            this._prevIgnoreSize = ignoreBefore;
        } else
            this.ignoreContentAdaptWithSize(this._prevIgnoreSize);
        this.setCapInsets(this._capInsets);
        this._imageRendererAdaptDirty = true;
    },

    /**
     * Returns ImageView is using scale9 renderer or not.
     * @returns {Boolean}
     */
    isScale9Enabled:function(){
        return this._scale9Enabled;
    },

    /**
     * Ignore the imageView's custom size, true that imageView will ignore it's custom size, use renderer's content size, false otherwise.
     * @override
     * @param ignore - */
    ignoreContentAdaptWithSize: function (ignore: any) {
        if (!this._scale9Enabled || (this._scale9Enabled && !ignore)) {
            uUI.Widget.prototype.ignoreContentAdaptWithSize.call(this, ignore);
            this._prevIgnoreSize = ignore;
        }
    },

    /**
     * Sets capinsets for button, if button is using scale9 renderer.
     * @param capInsets - */
    setCapInsets: function (capInsets: any) {
        if(!capInsets) return;

        var locInsets = this._capInsets;
        locInsets.x = capInsets.x;
        locInsets.y = capInsets.y;
        locInsets.width = capInsets.width;
        locInsets.height = capInsets.height;

        if (!this._scale9Enabled) return;
        this._imageRenderer.setCapInsets(capInsets);
    },

    /**
     * Returns cap insets of uUI.ImageView.
     * @returns {Rect}
     */
    getCapInsets:function(){
        return rect(this._capInsets);
    },

    _onSizeChanged: function () {
        uUI.Widget.prototype._onSizeChanged.call(this);
        this._imageRendererAdaptDirty = true;
    },

    _adaptRenderers: function(){
        if (this._imageRendererAdaptDirty){
            this._imageTextureScaleChangedWithSize();
            this._imageRendererAdaptDirty = false;
        }
    },

    /**
     * Returns the image's texture size.
     * @returns {Size}
     */
    getVirtualRendererSize: function(){
        return size(this._imageTextureSize);
    },

    /**
     * Returns the renderer of uUI.ImageView
     * @override
     * @returns {Node}
     */
    getVirtualRenderer: function () {
        return this._imageRenderer;
    },

    _imageTextureScaleChangedWithSize: function () {
        this._imageRenderer.setContentSize(this._contentSize);
        this._imageRenderer.setPosition(this._contentSize.width / 2.0, this._contentSize.height / 2.0);
    },

    /**
     * Returns the "class name" of uUI.ImageView.
     * @override
     * @returns {string}
     */
    getDescription: function () {
        return "ImageView";
    },

    _createCloneInstance:function(){
        return new uUI.ImageView();
    },

    _copySpecialProperties: function (imageView: any) {
        if(imageView instanceof uUI.ImageView){
            this._prevIgnoreSize = imageView._prevIgnoreSize;
            this._capInsets = imageView._capInsets;
            this.loadTexture(imageView._textureFile, imageView._imageTexType);
            this.setScale9Enabled(imageView._scale9Enabled);
        }
    },
    /**
     * Sets _customSize of uUI.Widget, if ignoreSize is true, the content size is its renderer's contentSize, otherwise the content size is parameter.
     * and updates size percent by parent content size. At last, updates its children's size and position.
     * @param contentSize - content size or width of content size
     * @param {Number} [height]
     * @override
     */
    setContentSize: function(contentSize: any, height: any){
        if (height) {
            contentSize = size(contentSize, height);
        }

        uUI.Widget.prototype.setContentSize.call(this, contentSize);
        this._imageRenderer.setContentSize(contentSize);
    }

});

/**
 * Allocates and initializes a UIImageView.
 * @deprecated since v3.0, please use new uUI.ImageView() instead.
 * @param imageFileName - * @param texType - * @returns {uUI.ImageView}
 */
uUI.ImageView.create = function (imageFileName: any, texType: any) {
    return new uUI.ImageView(imageFileName, texType);
};

// Constants
/**
 * The zOrder value of uUI.ImageView's renderer.
 * @constant
 * @type {number}
 */
uUI.ImageView.RENDERER_ZORDER = -1;
