import { LabelAtlas } from '../../../labels/uLabelAtlas.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { log } from '../../../components/uDebugger.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
import { uUI } from '../system/CocosGUI.js'
/**
 * The text atlas control of Cocos UI.
 * @class * @extends uUI.Widget
 *
 * @property string - - Content string of the label
 */
uUI.TextAtlas = uUI.Widget.extend(/** @lends uUI.TextAtlas# */{
    _labelAtlasRenderer: null,
    _stringValue: "",
    _charMapFileName: "",
    _itemWidth: 0,
    _itemHeight: 0,
    _startCharMap: "",
    _className: "TextAtlas",
    _labelAtlasRendererAdaptDirty: null,

    /**
     * Allocates and initializes a UILabelAtlas.                  <br/>
     * Constructor of uUI.TextAtlas, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param stringValue - * @param charMapFile - * @param itemWidth - * @param itemHeight - * @param startCharMap - * @example
     * // example
     * var uiLabelAtlas = new uUI.TextAtlas();
     */
    ctor: function (stringValue: any, charMapFile: any, itemWidth: any, itemHeight: any, startCharMap: any) {
        uUI.Widget.prototype.ctor.call(this);
        if (startCharMap !== undefined) {
            this.setProperty(stringValue, charMapFile, itemWidth, itemHeight, startCharMap);
        }
    },

    _initRenderer: function (this: any) {
        this._labelAtlasRenderer = new LabelAtlas();
        this._labelAtlasRenderer.setAnchorPoint(p(0.5, 0.5));
        this.addProtectedChild(this._labelAtlasRenderer, uUI.TextAtlas.RENDERER_ZORDER, -1);

        this._labelAtlasRenderer.addEventListener('load', function (this: any) {
            this._updateContentSizeWithTextureSize(this._labelAtlasRenderer.getContentSize());
            this._findLayout();
        }, this);
    },

    /**
     * initializes the UILabelAtlas with a string, a char map file(the atlas), the width and height of each element and the starting char of the atlas
     * @param stringValue - * @param charMapFile - * @param itemWidth - * @param itemHeight - * @param startCharMap - */
    setProperty: function (stringValue: any, charMapFile: any, itemWidth: any, itemHeight: any, startCharMap: any) {
        this._stringValue = stringValue;
        this._charMapFileName = charMapFile;
        this._itemWidth = itemWidth;
        this._itemHeight = itemHeight;
        this._startCharMap = startCharMap;

        this._labelAtlasRenderer.initWithString(
            stringValue,
            this._charMapFileName,
            this._itemWidth,
            this._itemHeight,
            this._startCharMap[0]
        );

        this._updateContentSizeWithTextureSize(this._labelAtlasRenderer.getContentSize());
        this._labelAtlasRendererAdaptDirty = true;
    },

    /**
     * Sets string value for ui text atlas.
     * @param value - */
    setString: function (value: any) {
        if (value === this._labelAtlasRenderer.getString())
            return;
        this._stringValue = value;
        this._labelAtlasRenderer.setString(value);
        this._updateContentSizeWithTextureSize(this._labelAtlasRenderer.getContentSize());
        this._labelAtlasRendererAdaptDirty = true;
    },

    /**
     * Sets string value for text atlas.
     * @deprecated since v3.0, please use setString instead.
     * @param value - */
    setStringValue: function (value: any) {
        log("Please use the setString");
        this.setString(value);
    },

    /**
     * get string value for text atlas.
     * @deprecated since v3.0, please use getString instead.
     * @returns {String}
     */
    getStringValue: function () {
        log("Please use the getString");
        return this.getString();
    },

    /**
     * get string value for ui text atlas.
     * @returns {String}
     */
    getString: function () {
        return this._labelAtlasRenderer.getString();
    },

    /**
     * Returns the length of string.
     * @returns {*|Number|long|int}
     */
    getStringLength: function () {
        return this._labelAtlasRenderer.getStringLength();
    },

    _onSizeChanged: function () {
        uUI.Widget.prototype._onSizeChanged.call(this);
        this._labelAtlasRendererAdaptDirty = true;
    },

    _adaptRenderers: function () {
        if (this._labelAtlasRendererAdaptDirty) {
            this._labelAtlasScaleChangedWithSize();
            this._labelAtlasRendererAdaptDirty = false;
        }
    },

    /**
     * Returns the renderer's content size
     * @overrider
     * @returns {Size}
     */
    getVirtualRendererSize: function () {
        return this._labelAtlasRenderer.getContentSize();
    },

    /**
     * Returns the renderer of uUI.TextAtlas.
     * @returns {Node}
     */
    getVirtualRenderer: function () {
        return this._labelAtlasRenderer;
    },

    _labelAtlasScaleChangedWithSize: function () {
        var locRenderer = this._labelAtlasRenderer;
        if (this._ignoreSize) {
            locRenderer.setScale(1.0);
        } else {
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
     * Returns the "class name" of uUI.TextAtlas.
     * @returns {string}
     */
    getDescription: function () {
        return "LabelAtlas";
    },

    _copySpecialProperties: function (labelAtlas: any) {
        if (labelAtlas) {
            this.setProperty(labelAtlas._stringValue, labelAtlas._charMapFileName, labelAtlas._itemWidth, labelAtlas._itemHeight, labelAtlas._startCharMap);
        }
    },

    _createCloneInstance: function () {
        return new uUI.TextAtlas();
    }
});

var _p = uUI.TextAtlas.prototype;

// Extended properties
/** @expose */
_p.string;
defineGetterSetter(_p, "string", _p.getString, _p.setString);

_p = null;

/**
 * allocates and initializes a UILabelAtlas.
 * @deprecated since v3.0, please use new uUI.TextAtlas() instead.
 * @returns {uUI.TextAtlas}
 */
uUI.TextAtlas.create = function (stringValue: any, charMapFile: any, itemWidth: any, itemHeight: any, startCharMap: any) {
    return new uUI.TextAtlas(stringValue, charMapFile, itemWidth, itemHeight, startCharMap);
};

// Constants
/**
 * The zOrder value of uUI.TextAtlas's renderer.
 * @type {number}
 */
uUI.TextAtlas.RENDERER_ZORDER = -1;
