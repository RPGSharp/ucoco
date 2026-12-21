import { size } from '../../../core/cocoa/uGeometry.js'
import { LabelTTF } from '../../../core/labelttf/uLabelTTF.js'
import { log } from '../../../components/uDebugger.js'
import { ProtectedNode } from '../base-classes/uProtectedNode.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
import { uUI } from '../system/CocosGUI.js'
/**
 * The text control of Cocos UI.
 * @class * @extends uUI.Widget
 *
 * @property boundingWidth - - Width of the bounding area of label, the real content width is limited by boundingWidth
 * @property boundingHeight - - Height of the bounding area of label, the real content height is limited by boundingHeight
 * @property string - - The content string of the label
 * @property stringLength - - <@readonly> The content string length of the label
 * @property font - - The label font with a style string: e.g. "18px Verdana"
 * @property fontName - - The label font name
 * @property fontSize - - The label font size
 * @property textAlign - - Horizontal Alignment of label, TEXT_ALIGNMENT_LEFT|TEXT_ALIGNMENT_CENTER|TEXT_ALIGNMENT_RIGHT
 * @property verticalAlign - - Vertical Alignment of label: VERTICAL_TEXT_ALIGNMENT_TOP|VERTICAL_TEXT_ALIGNMENT_CENTER|VERTICAL_TEXT_ALIGNMENT_BOTTOM
 * @property touchScaleEnabled - - Indicate whether the label will scale when touching
 */
uUI.Text = uUI.Widget.extend(/** @lends uUI.Text# */{
    _touchScaleChangeEnabled: false,
    _normalScaleValueX: 1,
    _normalScaleValueY: 1,
    _fontName: "Arial",
    _fontSize: 16,
    _onSelectedScaleOffset: 0.5,
    _labelRenderer: null,
    _textAreaSize: null,
    _textVerticalAlignment: 0,
    _textHorizontalAlignment: 0,
    _className: "Text",
    _type: null,
    _labelRendererAdaptDirty: true,

    /**
     * allocates and initializes a UILabel.
     * Constructor of uUI.Text. override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param textContent - * @param fontName - * @param fontSize - * @example
     * // example
     * var uiLabel = new uUI.Text();
     */
    ctor: function (textContent: any, fontName: any, fontSize: any) {
        this._type = uUI.Text.Type.SYSTEM;
        this._textAreaSize = size(0, 0);
        uUI.Widget.prototype.ctor.call(this);

        if (fontSize !== undefined) {
            this.setFontName(fontName);
            this.setFontSize(fontSize);
            this.setString(textContent);
        } else {
            this.setFontName(this._fontName);
        }
    },

    _initRenderer: function () {
        this._labelRenderer = new LabelTTF();
        this.addProtectedChild(this._labelRenderer, uUI.Text.RENDERER_ZORDER, -1);
    },

    /**
     * Changes the  value of uUI.Text.
     * @deprecated since v3.0, please use setString() instead.
     * @param text - */
    setText: function (text: any) {
        log("Please use the setString");
        this.setString(text);
    },

    /**
     * Changes the  value of uUI.Text.
     * @param text - */
    setString: function (text: any) {
        if(text === this._labelRenderer.getString()) return;
        this._setString(text);

        this._updateContentSizeWithTextureSize(this._labelRenderer.getContentSize());
    },

    _setString: function (text: any) {
        this._labelRenderer.setString(text);
        this._labelRendererAdaptDirty = true;
    },

    /**
     * Gets the string value of uUI.Text.
     * @deprecated since v3.0, please use getString instead.
     * @returns {String}
     */
    getStringValue: function () {
        log("Please use the getString");
        return this._labelRenderer.getString();
    },

    /**
     * Gets the string value of uUI.Text.
     * @returns {String}
     */
    getString: function () {
        return this._labelRenderer.getString();
    },

    /**
     * Gets the string length of uUI.Text.
     * @returns {Number}
     */
    getStringLength: function () {
        return this._labelRenderer.getStringLength();
    },

    /**
     * Sets fontSize
     * @param size - */
    setFontSize: function (size: any) {
        this._setFontSize(size);
        this._updateContentSizeWithTextureSize(this._labelRenderer.getContentSize());
    },

    _setFontSize: function (size: any) {
        this._labelRenderer.setFontSize(size);
        this._fontSize = size;
        this._labelRendererAdaptDirty = true;
    },

    /**
     * Returns font Size of uUI.Text
     * @returns {Number}
     */
    getFontSize: function () {
        return this._fontSize;
    },

    /**
     * Sets font name
     * @returns {String} name
     */
    setFontName: function (name: any) {
        this._setFontName(name);
        this._updateContentSizeWithTextureSize(this._labelRenderer.getContentSize());
    },

    _setFontName: function (name: any) {
        this._fontName = name;
        this._labelRenderer.setFontName(name);
        this._labelRendererAdaptDirty = true;
    },

    _updateUITextContentSize: function () {
        this._updateContentSizeWithTextureSize(this._labelRenderer.getContentSize());
    },

    /**
     * Returns font name of uUI.Text.
     * @returns {string}
     */
    getFontName: function () {
        return this._fontName;
    },

    _setFont: function (font: any) {
        var res = LabelTTF._fontStyleRE.exec(font);
        if (res) {
            this._fontSize = parseInt(res[1]);
            this._fontName = res[2];
            this._labelRenderer._setFont(font);
            this._labelScaleChangedWithSize();
        }
    },
    _getFont: function () {
        return this._labelRenderer._getFont();
    },

    /**
     * Returns the type of uUI.Text.
     * @returns {null}
     */
    getType: function () {
        return this._type;
    },

    /**
     * Sets text Area Size
     * @param size - */
    setTextAreaSize: function (size: any) {
        this._setTextAreaSize(size);
        this._updateContentSizeWithTextureSize(this._labelRenderer.getContentSize());
    },

    _setTextAreaSize: function (size: any) {
        this._labelRenderer.setDimensions(size);
        if (!this._ignoreSize){
            this._customSize = size;
        }
        this._labelRendererAdaptDirty = true;
    },

    /**
     * Returns renderer's dimension.
     * @returns {Size}
     */
    getTextAreaSize: function () {
        return this._labelRenderer.getDimensions();
    },

    /**
     * Sets Horizontal Alignment of LabelTTF
     * @param alignment - Horizontal Alignment
     */
    setTextHorizontalAlignment: function (alignment: any) {
        this._setTextHorizontalAlignment(alignment);
        this._updateContentSizeWithTextureSize(this._labelRenderer.getContentSize());
    },


    _setTextHorizontalAlignment: function (alignment: any) {
        this._labelRenderer.setHorizontalAlignment(alignment);
        this._labelRendererAdaptDirty = true;
    },

    /**
     * Returns Horizontal Alignment of label
     * @returns {TEXT_ALIGNMENT_LEFT|TEXT_ALIGNMENT_CENTER|TEXT_ALIGNMENT_RIGHT}
     */
    getTextHorizontalAlignment: function () {
        return this._labelRenderer.getHorizontalAlignment();
    },

    /**
     * Sets Vertical Alignment of label
     * @param alignment - */
    setTextVerticalAlignment: function (alignment: any) {
        this._setTextVerticalAlignment(alignment);
        this._updateContentSizeWithTextureSize(this._labelRenderer.getContentSize());
    },

    _setTextVerticalAlignment: function (alignment: any) {
        this._labelRenderer.setVerticalAlignment(alignment);
        this._labelRendererAdaptDirty = true;
    },
    /**
     * Gets text vertical alignment.
     * @returns {VERTICAL_TEXT_ALIGNMENT_TOP|VERTICAL_TEXT_ALIGNMENT_CENTER|VERTICAL_TEXT_ALIGNMENT_BOTTOM}
     */
    getTextVerticalAlignment: function () {
        return this._labelRenderer.getVerticalAlignment();
    },

    /**
     * Sets the touch scale enabled of label.
     * @param enable - */
    setTouchScaleChangeEnabled: function (enable: any) {
        this._touchScaleChangeEnabled = enable;
    },

    /**
     * Gets the touch scale enabled of label.
     * @returns {Boolean}
     */
    isTouchScaleChangeEnabled: function () {
        return this._touchScaleChangeEnabled;
    },

    _onPressStateChangedToNormal: function () {
        if (!this._touchScaleChangeEnabled)
            return;
        this._labelRenderer.setScaleX(this._normalScaleValueX);
        this._labelRenderer.setScaleY(this._normalScaleValueY);
    },

    _onPressStateChangedToPressed: function () {
        if (!this._touchScaleChangeEnabled)
            return;
        this._labelRenderer.setScaleX(this._normalScaleValueX + this._onSelectedScaleOffset);
        this._labelRenderer.setScaleY(this._normalScaleValueY + this._onSelectedScaleOffset);
    },

    _onPressStateChangedToDisabled: function () {
    },

    _onSizeChanged: function () {
        uUI.Widget.prototype._onSizeChanged.call(this);
        this._labelRendererAdaptDirty = true;
    },

    _adaptRenderers: function () {
        if (this._labelRendererAdaptDirty) {
            this._labelScaleChangedWithSize();
            this._labelRendererAdaptDirty = false;
        }
    },

    /**
     * Returns the renderer's content size.
     * @override
     * @returns {Size}
     */
    getVirtualRendererSize: function () {
        return this._labelRenderer.getContentSize();
    },

    /**
     * Returns the renderer of uUI.Text.
     * @returns {Node}
     */
    getVirtualRenderer: function () {
        return this._labelRenderer;
    },

    //@since v3.3
    getAutoRenderSize: function () {
        var virtualSize = this._labelRenderer.getContentSize();
        if (!this._ignoreSize) {
            this._labelRenderer.setDimensions(0, 0);
            virtualSize = this._labelRenderer.getContentSize();
            this._labelRenderer.setDimensions(this._contentSize.width, this._contentSize.height);
        }
        return virtualSize;
    },

    _labelScaleChangedWithSize: function () {
        var locContentSize = this._contentSize;
        if (this._ignoreSize) {
            this._labelRenderer.setScale(1.0);
            this._normalScaleValueX = this._normalScaleValueY = 1;
        } else {
            this._labelRenderer.setDimensions(size(locContentSize.width, locContentSize.height));
            var textureSize = this._labelRenderer.getContentSize();
            if (textureSize.width <= 0.0 || textureSize.height <= 0.0) {
                this._labelRenderer.setScale(1.0);
                return;
            }
            var scaleX = locContentSize.width / textureSize.width;
            var scaleY = locContentSize.height / textureSize.height;
            this._labelRenderer.setScaleX(scaleX);
            this._labelRenderer.setScaleY(scaleY);
            this._normalScaleValueX = scaleX;
            this._normalScaleValueY = scaleY;
        }
        this._labelRenderer.setPosition(locContentSize.width / 2.0, locContentSize.height / 2.0);
    },

    /**
     * Returns the "class name" of uUI.Text.
     * @returns {string}
     */
    getDescription: function () {
        return "Label";
    },

    /**
     * Enables shadow style and sets color, offset and blur radius styles.
     * @param shadowColor - * @param offset - * @param blurRadius - */
    enableShadow: function (shadowColor: any, offset: any, blurRadius: any) {
        this._labelRenderer.enableShadow(shadowColor, offset, blurRadius);
    },

    /**
     * Enables outline style and sets outline's color and size.
     * @param outlineColor - * @param outlineSize - */
    enableOutline: function (outlineColor: any, outlineSize: any) {
        this._labelRenderer.enableStroke(outlineColor, outlineSize);
    },

    /**
     * Enables glow color
     * @param glowColor
     */
    enableGlow: function (glowColor: any) {
        if (this._type === uUI.Text.Type.TTF)
            this._labelRenderer.enableGlow(glowColor);
    },

    /**
     * Disables renderer's effect.
     */
    disableEffect: function () {
        if (this._labelRenderer.disableEffect)
            this._labelRenderer.disableEffect();
    },

    _createCloneInstance: function () {
        return new uUI.Text();
    },

    _copySpecialProperties: function (uiLabel: any) {
        if (uiLabel instanceof uUI.Text) {
            this.setFontName(uiLabel._fontName);
            this.setFontSize(uiLabel.getFontSize());
            this.setString(uiLabel.getString());
            this.setTouchScaleChangeEnabled(uiLabel.touchScaleEnabled);
            this.setTextAreaSize(uiLabel._textAreaSize);
            this.setTextHorizontalAlignment(uiLabel._labelRenderer.getHorizontalAlignment());
            this.setTextVerticalAlignment(uiLabel._labelRenderer.getVerticalAlignment());
            this.setContentSize(uiLabel.getContentSize());
            this.setTextColor(uiLabel.getTextColor());
        }
    },

    _setBoundingWidth: function (value: any) {
        this._textAreaSize.width = value;
        this._labelRenderer._setBoundingWidth(value);
        this._labelScaleChangedWithSize();
    },
    _setBoundingHeight: function (value: any) {
        this._textAreaSize.height = value;
        this._labelRenderer._setBoundingHeight(value);
        this._labelScaleChangedWithSize();
    },
    _getBoundingWidth: function () {
        return this._textAreaSize.width;
    },
    _getBoundingHeight: function () {
        return this._textAreaSize.height;
    },

    _changePosition: function () {
        this._adaptRenderers();
    },

    setColor: function (color: any) {
        ProtectedNode.prototype.setColor.call(this, color);
        this._labelRenderer.setColor(color);
    },

    setTextColor: function (color: any) {
        this._labelRenderer.setFontFillColor(color);
    },

    getTextColor: function () {
        return this._labelRenderer._getFillStyle();
    }
});

var _p = uUI.Text.prototype;

// Extended properties
/** @expose */
_p.boundingWidth;
defineGetterSetter(_p, "boundingWidth", _p._getBoundingWidth, _p._setBoundingWidth);
/** @expose */
_p.boundingHeight;
defineGetterSetter(_p, "boundingHeight", _p._getBoundingHeight, _p._setBoundingHeight);
/** @expose */
_p.string;
defineGetterSetter(_p, "string", _p.getString, _p.setString);
/** @expose */
_p.stringLength;
defineGetterSetter(_p, "stringLength", _p.getStringLength);
/** @expose */
_p.font;
defineGetterSetter(_p, "font", _p._getFont, _p._setFont);
/** @expose */
_p.fontSize;
defineGetterSetter(_p, "fontSize", _p.getFontSize, _p.setFontSize);
/** @expose */
_p.fontName;
defineGetterSetter(_p, "fontName", _p.getFontName, _p.setFontName);
/** @expose */
_p.textAlign;
defineGetterSetter(_p, "textAlign", _p.getTextHorizontalAlignment, _p.setTextHorizontalAlignment);
/** @expose */
_p.verticalAlign;
defineGetterSetter(_p, "verticalAlign", _p.getTextVerticalAlignment, _p.setTextVerticalAlignment);

_p = null;

/**
 * allocates and initializes a UILabel.
 * @deprecated since v3.0, please use new uUI.Text() instead.
 * @returns {uUI.Text}
 */
uUI.Label = uUI.Text.create = function (textContent: any, fontName: any, fontSize: any) {
    return new uUI.Text(textContent, fontName, fontSize);
};

/**
 * The zOrder value of uUI.Text's renderer.
 * @constant
 * @type {number}
 */
uUI.Text.RENDERER_ZORDER = -1;

/**
 * @ignore
 */
uUI.Text.Type = {
    SYSTEM: 0,
    TTF: 1
};
