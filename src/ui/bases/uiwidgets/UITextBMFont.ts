import { Sprite } from '../../../core/sprites/uSprite.js'
import { LabelBMFont } from '../../../labels/uLabelBMFont.js'
import { log } from '../../../components/uDebugger.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
import { uUI } from '../system/CocosGUI.js'
/**
 * The TextBMFont control of Cocos UI, it rendered by LabelBMFont.
 * @class * @extends uUI.Widget
 *
 * @property string - - Content string of the label
 */
uUI.LabelBMFont = uUI.TextBMFont = uUI.Widget.extend(/** @lends uUI.TextBMFont# */{
    _labelBMFontRenderer: null,
    _fntFileHasInit: false,
    _fntFileName: "",
    _stringValue: "",
    _className: "TextBMFont",
    _labelBMFontRendererAdaptDirty: true,

    /**
     * Allocates and initializes a TextBMFont.                <br/>
     * Constructor of uUI.TextBMFont. override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param text - * @param filename - * @example
     * // example
     * var uiLabelBMFont = new uUI.TextBMFont();
     */
    ctor: function (text: any, filename: any) {
        uUI.Widget.prototype.ctor.call(this);
        this._loader = new Sprite.LoadManager();

        if (filename !== undefined) {
            this.setFntFile(filename);
            this.setString(text);
        }
    },

    _initRenderer: function () {
        this._labelBMFontRenderer = new LabelBMFont();
        this.addProtectedChild(this._labelBMFontRenderer, uUI.TextBMFont.RENDERER_ZORDER, -1);
    },

    /**
     * Initializes a bitmap font atlas with an initial string and the FNT file
     * @param fileName - */
    setFntFile: function (fileName: any) {
        if (!fileName)
            return;
        this._fntFileName = fileName;

        this._fntFileHasInit = true;
        this._labelBMFontRenderer.initWithString(this._stringValue, fileName);
        this._updateContentSizeWithTextureSize(this._labelBMFontRenderer.getContentSize());
        this._labelBMFontRendererAdaptDirty = true;

        var _self = this;
        var locRenderer = _self._labelBMFontRenderer;
        if (!locRenderer._textureLoaded) {
            locRenderer.addEventListener("load", function () {
                _self.setFntFile(_self._fntFileName);
            });
        }
    },

    /**
     * Sets string value for TextBMFont
     * @deprecated since v3.0, please use setString instead.
     * @param value - */
    setText: function (value: any) {
        log("Please use the setString");
        this.setString(value);
    },

    /**
     * Sets string value for TextBMFont
     * @param value - */
    setString: function (this: any, value: any) {
        this._loader.clear();
        if (!this._labelBMFontRenderer._textureLoaded) {
            this._loader.add(this._labelBMFontRenderer, function (this: any) {
                this.setString(value);
            }, this);
            return;
        }
        if (value === this._labelBMFontRenderer.getString())
            return;
        this._stringValue = value;
        this._labelBMFontRenderer.setString(value);
        if (!this._fntFileHasInit)
            return;
        this._updateContentSizeWithTextureSize(this._labelBMFontRenderer.getContentSize());
        this._labelBMFontRendererAdaptDirty = true;
    },

    /**
     * Returns string value for TextBMFont.
     * @returns {String}
     */
    getString: function () {
        return this._stringValue;
    },

    /**
     * Returns the length of TextBMFont's string.
     * @returns {Number}
     */
    getStringLength: function () {
        return this._labelBMFontRenderer.getStringLength();
    },

    _onSizeChanged: function () {
        uUI.Widget.prototype._onSizeChanged.call(this);
        this._labelBMFontRendererAdaptDirty = true;
    },

    _adaptRenderers: function () {
        if (this._labelBMFontRendererAdaptDirty) {
            this._labelBMFontScaleChangedWithSize();
            this._labelBMFontRendererAdaptDirty = false;
        }
    },

    /**
     * Returns TextBMFont's content size
     * @override
     * @returns {Size}
     */
    getVirtualRendererSize: function () {
        return this._labelBMFontRenderer.getContentSize();
    },

    /**
     * Returns the renderer of TextBMFont
     * @override
     * @returns {Node}
     */
    getVirtualRenderer: function () {
        return this._labelBMFontRenderer;
    },

    _labelBMFontScaleChangedWithSize: function () {
        var locRenderer = this._labelBMFontRenderer;
        if (this._ignoreSize)
            locRenderer.setScale(1.0);
        else {
            var textureSize = locRenderer.getContentSize();
            if (textureSize.width <= 0.0 || textureSize.height <= 0.0) {
                locRenderer.setScale(1.0);
                return;
            }
            locRenderer.setScaleX(this._contentSize.width / textureSize.width);
            locRenderer.setScaleY(this._contentSize.height / textureSize.height);
        }
        locRenderer.setPosition(this._contentSize.width / 2.0, this._contentSize.height / 2.0);
    },

    /**
     * Returns the "class name" of uUI.TextBMFont.
     * @returns {string}
     */
    getDescription: function () {
        return "TextBMFont";
    },

    _createCloneInstance: function () {
        return new uUI.TextBMFont();
    },

    _copySpecialProperties: function (labelBMFont: any) {
        this.setFntFile(labelBMFont._fntFileName);
        this.setString(labelBMFont._stringValue);
    }
});

var _p = uUI.TextBMFont.prototype;

// Extended properties
/** @expose */
_p.string;
defineGetterSetter(_p, "string", _p.getString, _p.setString);

_p = null;

/**
 * allocates and initializes a UILabelBMFont.
 * @deprecated since v3.0, please use new uUI.TextBMFont() instead.
 * @returns {uUI.TextBMFont}
 */
uUI.TextBMFont.create = function (text: any, filename: any) {
    return new uUI.TextBMFont(text, filename);
};

// Constants
/**
 * The zOrder value of TextBMFont's renderer.
 * @constant
 * @type {number}
 */
uUI.TextBMFont.RENDERER_ZORDER = -1;
