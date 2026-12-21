import { rect as _uRect } from '../../../core/cocoa/uGeometry.js'
import { size } from '../../../core/cocoa/uGeometry.js'
import { Sprite } from '../../../core/sprites/uSprite.js'
import { LabelTTF } from '../../../core/labelttf/uLabelTTF.js'
import { color } from '../../../core/platform/uTypes.js'
import { VERTICAL_TEXT_ALIGNMENT_CENTER } from '../../../core/platform/uTypes.js'
import { textureCache } from '../../../core/textures/uTextureCache.js'
import { SpriteFrame } from '../../../core/sprites/uSpriteFrame.js'
import { spriteFrameCache } from '../../../core/sprites/uSpriteFrameCache.js'
import { log } from '../../../components/uDebugger.js'
import { sizeEqualToSize } from '../../../core/cocoa/uGeometry.js'
import { scaleTo } from '../../../actions/uActionInterval.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
import { uUI } from '../system/CocosGUI.js'
import { rect } from '../../../core/cocoa/uGeometry.js'
/**
 * The button controls of Cocos UI.
 * @class * @extends uUI.Widget
 *
 * @property titleText - - The content string of the button title
 * @property titleFont - - The content string font of the button title
 * @property titleFontSize - - The content string font size of the button title
 * @property titleFontName - - The content string font name of the button title
 * @property titleColor - - The content string font color of the button title
 * @property pressedActionEnabled - - Indicate whether button has zoom effect when clicked
 */
uUI.Button = uUI.Widget.extend(/** @lends uUI.Button# */{
    _buttonScale9Renderer: null,
    _buttonNormalSpriteFrame: null,
    _buttonClickedSpriteFrame: null,
    _buttonDisableSpriteFrame: null,
    _titleRenderer: null,

    _normalFileName: "",
    _clickedFileName: "",
    _disabledFileName: "",

    _prevIgnoreSize: true,
    _scale9Enabled: false,

    _capInsetsNormal: null,

    _normalTexType: uUI.Widget.LOCAL_TEXTURE,
    _pressedTexType: uUI.Widget.LOCAL_TEXTURE,
    _disabledTexType: uUI.Widget.LOCAL_TEXTURE,

    _normalTextureSize: null,

    pressedActionEnabled: false,
    _titleColor: null,

    _zoomScale: 0.1,

    _normalTextureLoaded: false,
    _pressedTextureLoaded: false,
    _disabledTextureLoaded: false,

    _className: "Button",
    _normalTextureAdaptDirty: true,

    _fontName: "Thonburi",
    _fontSize: 12,
    _type: 0,

    /**
     * Allocates and initializes a UIButton.
     * Constructor of uUI.Button. override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param normalImage - * @param {String} [selectedImage=""]
     * @param {String} [disableImage=""]
     * @param {Number} [texType=uUI.Widget.LOCAL_TEXTURE]
     * @example
     * // example
     * var uiButton = new uUI.Button();
     */
    ctor: function (normalImage: any, selectedImage: any, disableImage: any, texType: any) {
        this._capInsetsNormal = rect(0, 0, 0, 0);
        this._normalTextureSize = size(0, 0);
        uUI.Widget.prototype.ctor.call(this);
        this.setTouchEnabled(true);

        this._normalLoader = new Sprite.LoadManager();
        this._clickedLoader = new Sprite.LoadManager();
        this._disabledLoader = new Sprite.LoadManager();

        if (normalImage) {
            this.loadTextures(normalImage, selectedImage,disableImage, texType);
        }
    },

    _createTitleRendererIfNeeded: function ( ) {
        if(!this._titleRenderer) {
            this._titleRenderer = new LabelTTF("");
            this._titleRenderer.setAnchorPoint(0.5, 0.5);
            this._titleColor = color.WHITE;
            this._titleRenderer.setVerticalAlignment(VERTICAL_TEXT_ALIGNMENT_CENTER);
            this.addProtectedChild(this._titleRenderer, uUI.Button.TITLE_RENDERER_ZORDER, -1);
        }
    },

    _initRenderer: function () {
        this._buttonScale9Renderer = new uUI.Scale9Sprite();

        this._buttonScale9Renderer.setRenderingType(uUI.Scale9Sprite.RenderingType.SIMPLE);

        this.addProtectedChild(this._buttonScale9Renderer, uUI.Button.DISABLED_RENDERER_ZORDER, -1);
    },

    /**
     * Sets if button is using scale9 renderer.
     * @param able - true that using scale9 renderer, false otherwise.
     */
    setScale9Enabled: function (able: any) {
        if (this._scale9Enabled === able)
            return;

        this._brightStyle = uUI.Widget.BRIGHT_STYLE_NONE;
        this._scale9Enabled = able;

        if (this._scale9Enabled) {
            this._buttonScale9Renderer.setRenderingType(uUI.Scale9Sprite.RenderingType.SLICED);
        } else {
            this._buttonScale9Renderer.setRenderingType(uUI.Scale9Sprite.RenderingType.SIMPLE);
        }

        if (this._scale9Enabled) {
            var ignoreBefore = this._ignoreSize;
            this.ignoreContentAdaptWithSize(false);
            this._prevIgnoreSize = ignoreBefore;
        } else {
            this.ignoreContentAdaptWithSize(this._prevIgnoreSize);
        }
        this.setCapInsets(this._capInsetsNormal);

        this.setBright(this._bright);

        this._normalTextureAdaptDirty = true;
    },

    /**
     *  Returns button is using scale9 renderer or not.
     * @returns {Boolean}
     */
    isScale9Enabled: function () {
        return this._scale9Enabled;
    },

    /**
     * Sets whether ignore the widget size
     * @param ignore - true that widget will ignore it's size, use texture size, false otherwise. Default value is true.
     * @override
     */
    ignoreContentAdaptWithSize: function (ignore: any) {
        if(this._unifySize){
            this._updateContentSize();
            return;
        }
        if (!this._scale9Enabled || (this._scale9Enabled && !ignore)) {
            uUI.Widget.prototype.ignoreContentAdaptWithSize.call(this, ignore);
            this._prevIgnoreSize = ignore;
        }
    },

    /**
     * Returns the renderer size.
     * @returns {Size}
     */
    getVirtualRendererSize: function(){
        if (this._unifySize)
            return this._getNormalSize();

        if (!this._normalTextureLoaded ) {
            if(this._titleRenderer && this._titleRenderer.getString().length > 0) {
                return this._titleRenderer.getContentSize();
            }
        }
        return size(this._normalTextureSize);
    },

    /**
     * Load textures for button.
     * @param normal - normal state of texture's filename.
     * @param selected - selected state of texture's filename.
     * @param disabled - disabled state of texture's filename.
     * @param texType - */
    loadTextures: function (normal: any, selected: any, disabled: any, texType: any) {
        this.loadTextureNormal(normal, texType);
        this.loadTexturePressed(selected, texType);
        this.loadTextureDisabled(disabled, texType);
    },

    _createSpriteFrameWithFile: function (file: any) {
        var texture = textureCache.getTextureForKey(file);
        if (!texture) {
            texture = textureCache.addImage(file);
        }
        if(!texture._textureLoaded) {
            return texture;
        }

        var textureSize = texture.getContentSize();
        var rect = _uRect(0, 0, textureSize.width, textureSize.height);
        return new SpriteFrame(texture, rect);
    },

    _createSpriteFrameWithName: function (name: any) {
        var frame = spriteFrameCache.getSpriteFrame(name);
        if (frame == null) {
            log("uUI.Scale9Sprite.initWithSpriteFrameName(): can't find the sprite frame by spriteFrameName");
            return null;
        }

        return frame;
    },

    /**
     * Load normal state texture for button.
     * @param normal - normal state of texture's filename.
     * @param texType - */
    loadTextureNormal: function (this: any, normal: any, texType: any) {
        if (!normal) return;

        texType = texType || uUI.Widget.LOCAL_TEXTURE;
        this._normalFileName = normal;
        this._normalTexType = texType;

        var normalSpriteFrame: any;
        switch (this._normalTexType){
            case uUI.Widget.LOCAL_TEXTURE:
              normalSpriteFrame = this._createSpriteFrameWithFile(normal);
              break;
            case uUI.Widget.PLIST_TEXTURE:
              if (normal[0] === "#") {
                  normal = normal.substr(1, normal.length - 1);
              }
              normalSpriteFrame = this._createSpriteFrameWithName(normal);
              break;
          default:
              break;
        }

        if(!normalSpriteFrame) {
            return;
        }

        if(!normalSpriteFrame._textureLoaded) {
            this._normalLoader.clear();
            this._normalLoader.once(normalSpriteFrame, function (this: any) {
                this.loadTextureNormal(this._normalFileName, this._normalTexType);
            }, this);
            return;
        }

        this._normalTextureLoaded = normalSpriteFrame._textureLoaded;
        this._buttonNormalSpriteFrame = normalSpriteFrame;
        this._buttonScale9Renderer.setSpriteFrame(normalSpriteFrame);
        if (this._scale9Enabled){
            this._buttonScale9Renderer.setCapInsets(this._capInsetsNormal);
        }

        // FIXME: https://github.com/cocos2d/cocos2d-x/issues/12249
        if(!this._ignoreSize &&  sizeEqualToSize(this._customSize, size(0, 0))) {
            this._customSize = this._buttonScale9Renderer.getContentSize();
        }

        this._normalTextureSize = this._buttonScale9Renderer.getContentSize();
        this._updateChildrenDisplayedRGBA();
        if (this._unifySize){
            if (this._scale9Enabled){
                this._buttonScale9Renderer.setCapInsets(this._capInsetsNormal);
                this._updateContentSizeWithTextureSize(this._getNormalSize());
            }
        }else {
            this._updateContentSizeWithTextureSize(this._normalTextureSize);
        }

        this._normalTextureAdaptDirty = true;
        this._findLayout();
    },

    /**
     * Load selected state texture for button.
     * @param selected - selected state of texture's filename.
     * @param texType - */
    loadTexturePressed: function (this: any, selected: any, texType: any) {
        if (!selected)
            return;
        texType = texType || uUI.Widget.LOCAL_TEXTURE;
        this._clickedFileName = selected;
        this._pressedTexType = texType;

        var clickedSpriteFrame: any;
        switch (this._pressedTexType) {
          case uUI.Widget.LOCAL_TEXTURE:
              clickedSpriteFrame = this._createSpriteFrameWithFile(selected);
              break;
          case uUI.Widget.PLIST_TEXTURE:
              if (selected[0] === "#") {
                  selected = selected.substr(1, selected.length - 1);
              }
              clickedSpriteFrame = this._createSpriteFrameWithName(selected);
              break;
          default:
              break;
        }

        if(!clickedSpriteFrame) return;

        if(!clickedSpriteFrame._textureLoaded) {
            this._clickedLoader.clear();
            this._clickedLoader.once(clickedSpriteFrame, function (this: any) {
                this.loadTexturePressed(this._clickedFileName, this._pressedTexType);
            }, this);
            return;
        }

        this._buttonClickedSpriteFrame = clickedSpriteFrame;
        this._updateChildrenDisplayedRGBA();

        this._pressedTextureLoaded = true;
    },

    /**
     * Load dark state texture for button.
     * @param disabled - disabled state of texture's filename.
     * @param texType - */
    loadTextureDisabled: function (this: any, disabled: any, texType: any) {
        if (!disabled)
            return;

        texType = texType || uUI.Widget.LOCAL_TEXTURE;
        this._disabledFileName = disabled;
        this._disabledTexType = texType;

        var disabledSpriteframe: any;
        switch (this._disabledTexType) {
          case uUI.Widget.LOCAL_TEXTURE:
              disabledSpriteframe = this._createSpriteFrameWithFile(disabled);
              break;
          case uUI.Widget.PLIST_TEXTURE:
              if (disabled[0] === "#") {
                  disabled = disabled.substr(1, disabled.length - 1);
              }
              disabledSpriteframe = this._createSpriteFrameWithName(disabled);
              break;
          default:
              break;
        }

        if(!disabledSpriteframe) return;

        if(!disabledSpriteframe._textureLoaded) {
            this._disabledLoader.clear();
            this._disabledLoader.once(disabledSpriteframe, function (this: any) {
                this.loadTextureDisabled(this._disabledFileName, this._disabledTexType);
            }, this);
            return;
        }

        this._buttonDisableSpriteFrame = disabledSpriteframe;
        this._updateChildrenDisplayedRGBA();

        this._disabledTextureLoaded = true;
        this._findLayout();
    },

    /**
     * Sets capinsets for button, if button is using scale9 renderer.
     * @param capInsets - */
    setCapInsets: function (capInsets: any) {
        this.setCapInsetsNormalRenderer(capInsets);
    },

    /**
     * Sets capinsets for button, if button is using scale9 renderer.
     * @param capInsets - */
    setCapInsetsNormalRenderer: function (capInsets: any) {
        if(!capInsets || !this._scale9Enabled)
            return;

        var x = capInsets.x, y = capInsets.y;
        var width = capInsets.width, height = capInsets.height;
        if (this._normalTextureSize.width < width){
            x = 0;
            width = 0;
        }
        if (this._normalTextureSize.height < height){
            y = 0;
            height = 0;
        }

        var locInsets = this._capInsetsNormal;
        locInsets.x = x;
        locInsets.y = y;
        locInsets.width = width;
        locInsets.height = height;

        this._capInsetsNormal = locInsets;
        this._buttonScale9Renderer.setCapInsets(locInsets);
    },

    /**
     *  Returns normal renderer cap insets.
     * @returns {Rect}
     */
    getCapInsetsNormalRenderer:function(){
        return rect(this._capInsetsNormal);
    },

    /**
     * Sets capinsets for button, if button is using scale9 renderer.
     * @param capInsets - */
    setCapInsetsPressedRenderer: function (capInsets: any) {
        this.setCapInsetsNormalRenderer(capInsets);
    },

    /**
     *  Returns pressed renderer cap insets.
     * @returns {Rect}
     */
    getCapInsetsPressedRenderer: function () {
        return rect(this._capInsetsNormal);
    },

    /**
     * Sets capinsets for button, if button is using scale9 renderer.
     * @param capInsets - */
    setCapInsetsDisabledRenderer: function (capInsets: any) {
        this.setCapInsetsNormalRenderer(capInsets);
    },

    /**
     * Returns disable renderer cap insets.
     * @returns {Rect}
     */
    getCapInsetsDisabledRenderer: function () {
        return rect(this._capInsetsNormal);
    },

    _onPressStateChangedToNormal: function () {
        this._buttonScale9Renderer.setSpriteFrame(this._buttonNormalSpriteFrame);

        this._buttonScale9Renderer.setState( uUI.Scale9Sprite.state.NORMAL);

        if (this._pressedTextureLoaded) {
            if (this.pressedActionEnabled){
                this._buttonScale9Renderer.stopAllActions();
                this._buttonScale9Renderer.setScale(1.0);

                if(this._titleRenderer) {
                    this._titleRenderer.stopAllActions();

                    if (this._unifySize){
                        var zoomTitleAction = scaleTo(uUI.Button.ZOOM_ACTION_TIME_STEP, 1, 1);
                        this._titleRenderer.runAction(zoomTitleAction);
                    }else{
                        this._titleRenderer.setScaleX(1);
                        this._titleRenderer.setScaleY(1);
                    }
                }

            }
        } else {
            this._buttonScale9Renderer.stopAllActions();
            this._buttonScale9Renderer.setScale(1.0);

            if (this._scale9Enabled) {
                this._buttonScale9Renderer.setColor(color.WHITE);
            }

            if(this._titleRenderer) {
                this._titleRenderer.stopAllActions();

                this._titleRenderer.setScaleX(1);
                this._titleRenderer.setScaleY(1);
            }
        }
    },

    _onPressStateChangedToPressed: function () {
        this._buttonScale9Renderer.setState(uUI.Scale9Sprite.state.NORMAL);

        if (this._pressedTextureLoaded) {
            this._buttonScale9Renderer.setSpriteFrame(this._buttonClickedSpriteFrame);

            if (this.pressedActionEnabled) {
                this._buttonScale9Renderer.stopAllActions();

                var zoomAction = scaleTo(uUI.Button.ZOOM_ACTION_TIME_STEP,
                                            1.0 + this._zoomScale,
                                            1.0 + this._zoomScale);
                this._buttonScale9Renderer.runAction(zoomAction);

                if(this._titleRenderer) {
                    this._titleRenderer.stopAllActions();
                    this._titleRenderer.runAction(scaleTo(uUI.Button.ZOOM_ACTION_TIME_STEP,
                                                             1 + this._zoomScale,
                                                             1 + this._zoomScale));
                }
            }
        } else {
            this._buttonScale9Renderer.setSpriteFrame(this._buttonClickedSpriteFrame);

            this._buttonScale9Renderer.stopAllActions();
            this._buttonScale9Renderer.setScale(1.0 + this._zoomScale, 1.0 + this._zoomScale);

            if (this._titleRenderer) {
                this._titleRenderer.stopAllActions();
                this._titleRenderer.setScaleX(1 + this._zoomScale);
                this._titleRenderer.setScaleY(1 + this._zoomScale);
            }
        }
    },

    _onPressStateChangedToDisabled: function () {
        //if disable resource is null
        if (!this._disabledTextureLoaded){
            if (this._normalTextureLoaded) {
                this._buttonScale9Renderer.setState(uUI.Scale9Sprite.state.GRAY);
            }
        }else{
            this._buttonScale9Renderer.setSpriteFrame(this._buttonDisableSpriteFrame);
        }

        this._buttonScale9Renderer.setScale(1.0);
    },

    _updateContentSize: function(){
        if (this._unifySize){
            if (this._scale9Enabled)
                uUI.ProtectedNode.setContentSize(this._customSize);
            else{
                var s = this._getNormalSize();
                uUI.ProtectedNode.setContentSize(s);
            }
            this._onSizeChanged();
            return;
        }

        if (this._ignoreSize)
            this.setContentSize(this.getVirtualRendererSize());
    },

    _onSizeChanged: function () {
        uUI.Widget.prototype._onSizeChanged.call(this);
        if(this._titleRenderer) {
            this._updateTitleLocation();
        }
        this._normalTextureAdaptDirty = true;
    },

    /**
     * Gets the Virtual Renderer of widget.
     * @returns {Node}
     */
    getVirtualRenderer: function () {
        return this._buttonScale9Renderer;
    },

    _normalTextureScaleChangedWithSize: function () {
        this._buttonScale9Renderer.setContentSize(this._contentSize);
        this._buttonScale9Renderer.setPosition(this._contentSize.width / 2, this._contentSize.height / 2);
    },

    _adaptRenderers: function(){
        if (this._normalTextureAdaptDirty) {
            this._normalTextureScaleChangedWithSize();
            this._normalTextureAdaptDirty = false;
        }
    },

    _updateTitleLocation: function(){
        this._titleRenderer.setPosition(this._contentSize.width * 0.5, this._contentSize.height * 0.5);
    },

    /**
     * Changes if button can be clicked zoom effect.
     * @param enabled - */
    setPressedActionEnabled: function (enabled: any) {
        this.pressedActionEnabled = enabled;
    },

    /**
     * Sets title text to uUI.Button
     * @param text - */
    setTitleText: function (text: any) {
        if(text === this.getTitleText()) return;

        this._createTitleRendererIfNeeded();

        this._titleRenderer.setString(text);
        if (this._ignoreSize){
            var s = this.getVirtualRendererSize();
            this.setContentSize(s);
        }else{
            this._titleRenderer._renderCmd._updateTTF();
        }
    },

    /**
     * Returns title text of uUI.Button
     * @returns {String} text
     */
    getTitleText: function () {
        if(this._titleRenderer) {
            return this._titleRenderer.getString();
        }
        return "";
    },

    /**
     * Sets title color to uUI.Button.
     * @param color - */
    setTitleColor: function (color: any) {
        this._createTitleRendererIfNeeded();
        this._titleRenderer.setFontFillColor(color);
    },

    /**
     * Returns title color of uUI.Button
     * @returns {Color}
     */
    getTitleColor: function () {
        if (this._titleRenderer) {
            return this._titleRenderer._getFillStyle();
        }
        return color.WHITE;
    },

    /**
     * Sets title fontSize to uUI.Button
     * @param size - */
    setTitleFontSize: function (size: any) {
        this._createTitleRendererIfNeeded();

        this._titleRenderer.setFontSize(size);
        this._fontSize = size;
    },

    /**
     * Returns title fontSize of uUI.Button.
     * @returns {Number}
     */
    getTitleFontSize: function () {
        if (this._titleRenderer) {
            return this._titleRenderer.getFontSize();
        }
        return this._fontSize;
    },

    /**
     * When user pressed the button, the button will zoom to a scale.
     * The final scale of the button  equals (button original scale + _zoomScale)
     * @since v3.2
     * @param scale
     */
    setZoomScale: function(scale: any){
        this._zoomScale = scale;
    },

    /**
     * Returns a zoom scale
     * @since v3.2
     * @returns {number}
     */
    getZoomScale: function(){
        return this._zoomScale;
    },

    /**
     * Returns the normalize of texture size
     * @since v3.3
     * @returns {Size}
     */
    getNormalTextureSize: function(){
        return this._normalTextureSize;
    },

    /**
     * Sets title fontName to uUI.Button.
     * @param fontName - */
    setTitleFontName: function (fontName: any) {
        this._createTitleRendererIfNeeded();

        this._titleRenderer.setFontName(fontName);
        this._fontName = fontName;
    },

    /**
     * Get the title renderer.
     * title ttf object.
     * @returns {LabelTTF}
     */
    getTitleRenderer: function(){
        return this._titleRenderer;
    },

    /**
     * Gets title fontName of uUI.Button.
     * @returns {String}
     */
    getTitleFontName: function () {
        if(this._titleRenderer) {
            return this._titleRenderer.getFontName();
        }
        return this._fontName;
    },

    _setTitleFont: function (font: any) {
        this._titleRenderer.font = font;
    },
    _getTitleFont: function () {
        return this._titleRenderer.font;
    },

    /**
     * Returns the "class name" of widget.
     * @override
     * @returns {string}
     */
    getDescription: function () {
        return "Button";
    },

    _createCloneInstance: function () {
        return new uUI.Button();
    },

    _copySpecialProperties: function (uiButton: any) {
        this._prevIgnoreSize = uiButton._prevIgnoreSize;
        this._capInsetsNormal = uiButton._capInsetsNormal;
        this.setScale9Enabled(uiButton._scale9Enabled);

        this.loadTextureNormal(uiButton._normalFileName, uiButton._normalTexType);
        this.loadTexturePressed(uiButton._clickedFileName, uiButton._pressedTexType);
        this.loadTextureDisabled(uiButton._disabledFileName, uiButton._disabledTexType);

        if(uiButton._titleRenderer && uiButton._titleRenderer._string) {
            this.setTitleText(uiButton.getTitleText());
            this.setTitleFontName(uiButton.getTitleFontName());
            this.setTitleFontSize(uiButton.getTitleFontSize());
            this.setTitleColor(uiButton.getTitleColor());
        }
        this.setPressedActionEnabled(uiButton.pressedActionEnabled);
        this.setZoomScale(uiButton._zoomScale);
    },

    _getNormalSize: function(){
        var titleSize: any;
        if (this._titleRenderer !== null)
            titleSize = this._titleRenderer.getContentSize();

        var imageSize = this._buttonScale9Renderer.getContentSize();
        var width = titleSize.width > imageSize.width ? titleSize.width : imageSize.width;
        var height = titleSize.height > imageSize.height ? titleSize.height : imageSize.height;

        return size(width,height);
    }
});

var _p = uUI.Button.prototype;

// Extended properties
/** @expose */
_p.titleText;
defineGetterSetter(_p, "titleText", _p.getTitleText, _p.setTitleText);
/** @expose */
_p.titleFont;
defineGetterSetter(_p, "titleFont", _p._getTitleFont, _p._setTitleFont);
/** @expose */
_p.titleFontSize;
defineGetterSetter(_p, "titleFontSize", _p.getTitleFontSize, _p.setTitleFontSize);
/** @expose */
_p.titleFontName;
defineGetterSetter(_p, "titleFontName", _p.getTitleFontName, _p.setTitleFontName);
/** @expose */
_p.titleColor;
defineGetterSetter(_p, "titleColor", _p.getTitleColor, _p.setTitleColor);

_p = null;

/**
 * allocates and initializes a UIButton.
 * @deprecated since v3.0, please use new uUI.Button() instead.
 * @param {string} [normalImage]    normal state texture name
 * @param {string} [selectedImage]  selected state texture name
 * @param {string} [disableImage]   disabled state texture name
 * @param {string} [texType]
 * @returns {uUI.Button}
 */
uUI.Button.create = function (normalImage: any, selectedImage: any, disableImage: any, texType: any) {
    return new uUI.Button(normalImage, selectedImage, disableImage, texType);
};

// Constants
/**
 * The normal renderer's zOrder value of uUI.Button.
 * @constant
 * @type {number}
 */
uUI.Button.NORMAL_RENDERER_ZORDER = -2;
/**
 * The pressed renderer's zOrder value uUI.Button.
 * @constant
 * @type {number}
 */
uUI.Button.PRESSED_RENDERER_ZORDER = -2;
/**
 * The disabled renderer's zOrder value of uUI.Button.
 * @constant
 * @type {number}
 */
uUI.Button.DISABLED_RENDERER_ZORDER = -2;
/**
 * The title renderer's zOrder value of uUI.Button.
 * @constant
 * @type {number}
 */
uUI.Button.TITLE_RENDERER_ZORDER = -1;

/**
 * the zoom action time step of uUI.Button
 * @constant
 * @type {number}
 */
uUI.Button.ZOOM_ACTION_TIME_STEP = 0.05;

/**
 * @ignore
 */
uUI.Button.SYSTEM = 0;
uUI.Button.TTF = 1;
