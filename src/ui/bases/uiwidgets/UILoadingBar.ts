import { size } from '../../../core/cocoa/uGeometry.js'
import { rect } from '../../../core/cocoa/uGeometry.js'
import { Sprite } from '../../../core/sprites/uSprite.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
import { uUI } from '../system/CocosGUI.js'
/**
 * The LoadingBar control of Cocos UI.
 * @class * @extends uUI.Widget
 *
 * @property direction - - The progress direction of loadingbar
 * @property percent - - The current progress of loadingbar
 */
uUI.LoadingBar = uUI.Widget.extend(/** @lends uUI.LoadingBar# */{
    _direction: null,
    _percent: 100,
    _totalLength: 0,
    _barRenderer: null,
    _renderBarTexType: uUI.Widget.LOCAL_TEXTURE,
    _barRendererTextureSize: null,
    _scale9Enabled: false,
    _prevIgnoreSize: true,
    _capInsets: null,
    _textureFile: "",
    _isTextureLoaded: false,
    _className: "LoadingBar",
    _barRendererAdaptDirty: true,

    /**
     * allocates and initializes a UILoadingBar.                                                        <br/>
     * Constructor of uUI.LoadingBar, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param textureName - * @param percentage - * @example
     * // example
     * var uiLoadingBar = new uUI.LoadingBar;
     */
    ctor: function (textureName: any, percentage: any) {
        this._direction = uUI.LoadingBar.TYPE_LEFT;
        this._barRendererTextureSize = size(0, 0);
        this._capInsets = rect(0, 0, 0, 0);
        uUI.Widget.prototype.ctor.call(this);

        if (textureName !== undefined)
            this.loadTexture(textureName);
        if (percentage !== undefined)
            this.setPercent(percentage);
    },

    _initRenderer: function () {
        //todo use Scale9Sprite
        this._barRenderer = new Sprite();
        this.addProtectedChild(this._barRenderer, uUI.LoadingBar.RENDERER_ZORDER, -1);
        this._barRenderer.setAnchorPoint(0.0, 0.5);
    },

    /**
     * Changes the progress direction of LoadingBar.                           <br/>
     * LoadingBarTypeLeft means progress left to right, LoadingBarTypeRight otherwise.
     * @param dir - */
    setDirection: function (dir: any) {
        if (this._direction === dir)
            return;
        this._direction = dir;
        switch (this._direction) {
            case uUI.LoadingBar.TYPE_LEFT:
                this._barRenderer.setAnchorPoint(0, 0.5);
                this._barRenderer.setPosition(0, this._contentSize.height * 0.5);
                if (!this._scale9Enabled)
                    this._barRenderer.setFlippedX(false);

                break;
            case uUI.LoadingBar.TYPE_RIGHT:
                this._barRenderer.setAnchorPoint(1, 0.5);
                this._barRenderer.setPosition(this._totalLength, this._contentSize.height * 0.5);
                if (!this._scale9Enabled)
                    this._barRenderer.setFlippedX(true);

                break;
        }
    },

    /**
     * Returns the progress direction of LoadingBar.                               <br/>
     * LoadingBarTypeLeft means progress left to right, LoadingBarTypeRight otherwise.
     * @returns {uUI.LoadingBar.TYPE_LEFT | uUI.LoadingBar.TYPE_RIGHT}
     */
    getDirection: function () {
        return this._direction;
    },

    /**
     * Loads texture for LoadingBar.
     * @param texture - * @param texType - */
    loadTexture: function (texture: any, texType: any) {
        if (!texture)
            return;
        texType = texType || uUI.Widget.LOCAL_TEXTURE;
        this._renderBarTexType = texType;
        this._textureFile = texture;
        var barRenderer = this._barRenderer;

        var self = this;
        if (!barRenderer._textureLoaded) {
            barRenderer.addEventListener("load", function () {
                self.loadTexture(self._textureFile, self._renderBarTexType);
                self._setPercent(self._percent);
            });
        }

        switch (this._renderBarTexType) {
            case uUI.Widget.LOCAL_TEXTURE:
                barRenderer.initWithFile(texture);
                break;
            case uUI.Widget.PLIST_TEXTURE:
                barRenderer.initWithSpriteFrameName(texture);
                break;
            default:
                break;
        }

        var bz = barRenderer.getContentSize();
        this._barRendererTextureSize.width = bz.width;
        this._barRendererTextureSize.height = bz.height;

        switch (this._direction) {
            case uUI.LoadingBar.TYPE_LEFT:
                barRenderer.setAnchorPoint(0, 0.5);
                if (!this._scale9Enabled)
                    barRenderer.setFlippedX(false);
                break;
            case uUI.LoadingBar.TYPE_RIGHT:
                barRenderer.setAnchorPoint(1, 0.5);
                if (!this._scale9Enabled)
                    barRenderer.setFlippedX(true);
                break;
        }
        if (this._scale9Enabled)
            barRenderer.setCapInsets(this._capInsets);

        this._updateChildrenDisplayedRGBA();
        this._barRendererScaleChangedWithSize();
        this._updateContentSizeWithTextureSize(this._barRendererTextureSize);
        this._barRendererAdaptDirty = true;
        this._findLayout();
    },

    /**
     * Sets if LoadingBar is using scale9 renderer.
     * @param enabled - */
    setScale9Enabled: function (enabled: any) {
        //todo use setScale9Enabled
        if (this._scale9Enabled === enabled)
            return;
        this._scale9Enabled = enabled;
        this.removeProtectedChild(this._barRenderer);

        this._barRenderer = this._scale9Enabled ? new uUI.Scale9Sprite() : new Sprite();

        this.loadTexture(this._textureFile, this._renderBarTexType);
        this.addProtectedChild(this._barRenderer, uUI.LoadingBar.RENDERER_ZORDER, -1);
        if (this._scale9Enabled) {
            var ignoreBefore = this._ignoreSize;
            this.ignoreContentAdaptWithSize(false);
            this._prevIgnoreSize = ignoreBefore;
        } else
            this.ignoreContentAdaptWithSize(this._prevIgnoreSize);
        this.setCapInsets(this._capInsets);
        this.setPercent(this._percent);
        this._barRendererAdaptDirty = true;
    },

    /**
     * Returns LoadingBar is using scale9 renderer or not..
     * @returns {Boolean}
     */
    isScale9Enabled: function () {
        return this._scale9Enabled;
    },

    /**
     * Sets capinsets for LoadingBar, if LoadingBar is using scale9 renderer.
     * @param capInsets - */
    setCapInsets: function (capInsets: any) {
        if (!capInsets)
            return;
        var locInsets = this._capInsets;
        locInsets.x = capInsets.x;
        locInsets.y = capInsets.y;
        locInsets.width = capInsets.width;
        locInsets.height = capInsets.height;

        if (this._scale9Enabled)
            this._barRenderer.setCapInsets(capInsets);
    },

    /**
     * Returns cap insets for loadingBar.
     * @returns {Rect}
     */
    getCapInsets: function () {
        return rect(this._capInsets);
    },

    /**
     * The current progress of loadingBar
     * @param percent - percent value from 1 to 100.
     */
    setPercent: function (percent: any) {
        if (percent > 100)
            percent = 100;
        if (percent < 0)
            percent = 0;
        if (percent === this._percent)
            return;
        this._percent = percent;
        this._setPercent(percent);
    },

    _setPercent: function () {
        var res: any, rect: any, spriteRenderer: any, spriteTextureRect: any;

        if (this._totalLength <= 0)
            return;
        res = this._percent / 100.0;

        if (this._scale9Enabled)
            this._setScale9Scale();
        else {
            spriteRenderer = this._barRenderer;
            spriteTextureRect = this._barRendererTextureSize;
            rect = spriteRenderer.getTextureRect();
            rect.width = spriteTextureRect.width * res;
            spriteRenderer.setTextureRect(
                rect(
                    rect.x,
                    rect.y,
                    spriteTextureRect.width * res,
                    spriteTextureRect.height
                ),
                spriteRenderer._rectRotated
            );
        }
    },

    /**
     * Sets the contentSize of uUI.LoadingBar
     * @override
     * @param contentSize - * @param {Number} [height]
     */
    setContentSize: function (contentSize: any, height: any) {
        uUI.Widget.prototype.setContentSize.call(this, contentSize, height);
        this._totalLength = (height === undefined) ? contentSize.width : contentSize;
    },

    /**
     * Returns the progress direction of LoadingBar.
     * @returns {number} percent value from 1 to 100.
     */
    getPercent: function () {
        return this._percent;
    },

    _onSizeChanged: function () {
        uUI.Widget.prototype._onSizeChanged.call(this);
        this._barRendererAdaptDirty = true;
    },

    _adaptRenderers: function () {
        if (this._barRendererAdaptDirty) {
            this._barRendererScaleChangedWithSize();
            this._barRendererAdaptDirty = false;
        }
    },

    /**
     * Ignore the LoadingBar's custom size,  if ignore is true that LoadingBar will ignore it's custom size, use renderer's content size, false otherwise.
     * @override
     * @param ignore - */
    ignoreContentAdaptWithSize: function (ignore: any) {
        if (!this._scale9Enabled || (this._scale9Enabled && !ignore)) {
            uUI.Widget.prototype.ignoreContentAdaptWithSize.call(this, ignore);
            this._prevIgnoreSize = ignore;
        }
    },

    /**
     * Returns the texture size of renderer.
     * @returns {Size|*}
     */
    getVirtualRendererSize: function () {
        return size(this._barRendererTextureSize);
    },

    /**
     * Returns the renderer of uUI.LoadingBar
     * @override
     * @returns {Node}
     */
    getVirtualRenderer: function () {
        return this._barRenderer;
    },

    _barRendererScaleChangedWithSize: function () {
        var locBarRender = this._barRenderer, locContentSize = this._contentSize;
        if(this._unifySize){
            this._totalLength = this._contentSize.width;
            this.setPercent(this._percent);
        }else if (this._ignoreSize) {
            if (!this._scale9Enabled) {
                this._totalLength = this._barRendererTextureSize.width;
                locBarRender.setScale(1.0);
            }
        } else {
            this._totalLength = locContentSize.width;
            if (this._scale9Enabled) {
                this._setScale9Scale();
                locBarRender.setScale(1.0);
            } else {
                var textureSize = this._barRendererTextureSize;
                if (textureSize.width <= 0.0 || textureSize.height <= 0.0) {
                    locBarRender.setScale(1.0);
                    return;
                }
                var scaleX = locContentSize.width / textureSize.width;
                var scaleY = locContentSize.height / textureSize.height;
                locBarRender.setScaleX(scaleX);
                locBarRender.setScaleY(scaleY);
            }
        }
        switch (this._direction) {
            case uUI.LoadingBar.TYPE_LEFT:
                locBarRender.setPosition(0, locContentSize.height * 0.5);
                break;
            case uUI.LoadingBar.TYPE_RIGHT:
                locBarRender.setPosition(this._totalLength, locContentSize.height * 0.5);
                break;
            default:
                break;
        }
    },

    _setScale9Scale: function () {
        var width = (this._percent) / 100 * this._totalLength;
        this._barRenderer.setPreferredSize(size(width, this._contentSize.height));
    },

    /**
     * Returns the "class name" of widget.
     * @returns {string}
     */
    getDescription: function () {
        return "LoadingBar";
    },

    _createCloneInstance: function () {
        return new uUI.LoadingBar();
    },

    _copySpecialProperties: function (loadingBar: any) {
        if (loadingBar instanceof uUI.LoadingBar) {
            this._prevIgnoreSize = loadingBar._prevIgnoreSize;
            this.setScale9Enabled(loadingBar._scale9Enabled);
            this.loadTexture(loadingBar._textureFile, loadingBar._renderBarTexType);
            this.setCapInsets(loadingBar._capInsets);
            this.setPercent(loadingBar._percent);
            this.setDirection(loadingBar._direction);
        }
    }
});

var _p = uUI.LoadingBar.prototype;

// Extended properties
/** @expose */
_p.direction;
defineGetterSetter(_p, "direction", _p.getDirection, _p.setDirection);
/** @expose */
_p.percent;
defineGetterSetter(_p, "percent", _p.getPercent, _p.setPercent);

_p = null;

/**
 * Allocates and initializes a UILoadingBar.
 * @deprecated since v3.0, please use new uUI.LoadingBar() instead.
 * @param textureName - * @param percentage - * @returns {uUI.LoadingBar}
 */
uUI.LoadingBar.create = function (textureName: any, percentage: any) {
    return new uUI.LoadingBar(textureName, percentage);
};

// Constants
//loadingBar Type

/**
 * The left direction of uUI.LoadingBar.
 * @constant
 * @type {number}
 */
uUI.LoadingBar.TYPE_LEFT = 0;
/**
 * The right direction of uUI.LoadingBar.
 * @constant
 * @type {number}
 */
uUI.LoadingBar.TYPE_RIGHT = 1;

/**
 * The zOrder value of uUI.LoadingBar's renderer.
 * @constant
 * @type {number}
 */
uUI.LoadingBar.RENDERER_ZORDER = -1;
