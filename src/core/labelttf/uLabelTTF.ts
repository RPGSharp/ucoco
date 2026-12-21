import { setClass } from '../../RuntimeState.js'
import './LabelTTFPropertyDefine.js'
export let LabelTTF: any
import { Sprite } from '../sprites/uSprite.js'
import { TEXT_ALIGNMENT_CENTER } from '../platform/uTypes.js'
import { VERTICAL_TEXT_ALIGNMENT_TOP } from '../platform/uTypes.js'
import { size } from '../cocoa/uGeometry.js'
import { TEXT_ALIGNMENT_LEFT } from '../platform/uTypes.js'
import { view } from '../../components/uBoot.js'
import { Node } from '../base-nodes/uNode.js'
import { p } from '../cocoa/uGeometry.js'
import { color } from '../platform/uTypes.js'
import { FontDefinition } from '../platform/uTypes.js'
import { contentScaleFactor } from '../platform/uMacro.js'
import { log } from '../../components/uDebugger.js'
import { _LogInfos } from '../../components/uDebugger.js'
import { renderer } from '../../components/uBoot.js'
import { _renderType } from '../../components/uBoot.js'
import { game } from '../../components/uBoot.js'
import { assert } from '../../RuntimeState.js'
import { isFunction } from '../../RuntimeState.js'
import { _tmp } from '../platform/uCommon.js'
/**
 * <p>LabelTTF is a subclass of TextureNode that knows how to render text labels with system font or a ttf font file<br/>
 * All features from Sprite are valid in LabelTTF<br/>
 * LabelTTF objects are slow for js-binding on mobile devices.<br/>
 * Consider using LabelAtlas or LabelBMFont instead.<br/>
 * You can create a LabelTTF from a font name, alignment, dimension and font size or a FontDefinition object.</p>
 * @class * @extends Sprite
 *
 * @param text - * @param {String|FontDefinition} [fontName="Arial"]
 * @param {Number} [fontSize=16]
 * @param {Size} [dimensions=size(0,0)]
 * @param {Number} [hAlignment=TEXT_ALIGNMENT_LEFT]
 * @param {Number} [vAlignment=VERTICAL_TEXT_ALIGNMENT_TOP]
 * @example
 * var myLabel = new LabelTTF('label text',  'Times New Roman', 32, size(320,32), TEXT_ALIGNMENT_LEFT);
 *
 * var fontDef = new FontDefinition();
 * fontDef.fontName = "Arial";
 * fontDef.fontSize = "32";
 * var myLabel = new LabelTTF('label text',  fontDef);
 *
 * @property string - - Content string of label
 * @property textAlign - - Horizontal Alignment of label: TEXT_ALIGNMENT_LEFT|TEXT_ALIGNMENT_CENTER|TEXT_ALIGNMENT_RIGHT
 * @property verticalAlign - - Vertical Alignment of label: VERTICAL_TEXT_ALIGNMENT_TOP|VERTICAL_TEXT_ALIGNMENT_CENTER|VERTICAL_TEXT_ALIGNMENT_BOTTOM
 * @property fontSize - - Font size of label
 * @property fontName - - Font name of label
 * @property font - - The label font with a style string: e.g. "18px Verdana"
 * @property boundingWidth - - Width of the bounding box of label, the real content width is limited by boundingWidth
 * @property boundingHeight - - Height of the bounding box of label, the real content height is limited by boundingHeight
 * @property fillStyle - - The fill color
 * @property strokeStyle - - The stroke color
 * @property lineWidth - - The line width for stroke
 * @property shadowOffsetX - - The x axis offset of shadow
 * @property shadowOffsetY - - The y axis offset of shadow
 * @property shadowOpacity - - The opacity of shadow
 * @property shadowBlur - - The blur size of shadow
 */
LabelTTF = Sprite.extend(/** @lends LabelTTF# */{
    _dimensions: null,
    _hAlignment: TEXT_ALIGNMENT_CENTER,
    _vAlignment: VERTICAL_TEXT_ALIGNMENT_TOP,
    _fontName: null,
    _fontSize: 0.0,
    _string: "",
    _originalText: null,
    _onCacheCanvasMode: true,

    // font shadow
    _shadowEnabled: false,
    _shadowOffset: null,
    _shadowOpacity: 0,
    _shadowBlur: 0,
    _shadowColor: null,

    // font stroke
    _strokeEnabled: false,
    _strokeColor: null,
    _strokeSize: 0,

    // font tint
    _textFillColor: null,

    _strokeShadowOffsetX: 0,
    _strokeShadowOffsetY: 0,
    _needUpdateTexture: false,

    _lineWidths: null,
    _className: "LabelTTF",

    //for web
    _fontStyle: "normal",
    _fontWeight: "normal",
    _lineHeight: "normal",

    /**
     * Initializes the LabelTTF with a font name, alignment, dimension and font size, do not call it by yourself,
     * you should pass the correct arguments in constructor to initialize the label.
     * @param label - string
     * @param fontName - * @param fontSize - * @param {Size} [dimensions=]
     * @param {Number} [hAlignment=]
     * @param {Number} [vAlignment=]
     * @returns {Boolean} return false on error
     */
    initWithString: function (label: any, fontName: any, fontSize: any, dimensions: any, hAlignment: any, vAlignment: any) {
        var strInfo: any;
        if (label)
            strInfo = label + "";
        else
            strInfo = "";

        fontSize = fontSize || 16;
        dimensions = dimensions || size(0, 0/*fontSize*/);
        hAlignment = hAlignment || TEXT_ALIGNMENT_LEFT;
        vAlignment = vAlignment || VERTICAL_TEXT_ALIGNMENT_TOP;

        this._opacityModifyRGB = false;
        this._dimensions = size(dimensions.width, dimensions.height);
        this._fontName = fontName || "Arial";
        this._hAlignment = hAlignment;
        this._vAlignment = vAlignment;

        this._fontSize = fontSize;
        this._renderCmd._setFontStyle(this._fontName, fontSize, this._fontStyle, this._fontWeight);
        this.string = strInfo;
        this._renderCmd._setColorsString();
        this._renderCmd._updateTexture();
        this._setUpdateTextureDirty();

        // Needed for high dpi text.
        // In order to render it crisp, we request devicePixelRatio times the
        // font size and scale it down 1/devicePixelRatio.
        this._scaleX = this._scaleY = 1 / view.getDevicePixelRatio();
        return true;
    },

    _setUpdateTextureDirty: function () {
        this._needUpdateTexture = true;
        this._renderCmd.setDirtyFlag(Node._dirtyFlags.textDirty);
    },

    ctor: function (text: any, fontName: any, fontSize: any, dimensions: any, hAlignment: any, vAlignment: any) {
        Sprite.prototype.ctor.call(this);

        this._dimensions = size(0, 0);
        this._hAlignment = TEXT_ALIGNMENT_LEFT;
        this._vAlignment = VERTICAL_TEXT_ALIGNMENT_TOP;
        this._opacityModifyRGB = false;
        this._fontName = "Arial";

        this._shadowEnabled = false;
        this._shadowOffset = p(0, 0);
        this._shadowOpacity = 0;
        this._shadowBlur = 0;

        this._strokeEnabled = false;
        this._strokeColor = color(255, 255, 255, 255);
        this._strokeSize = 0;

        this._textFillColor = color(255, 255, 255, 255);
        this._strokeShadowOffsetX = 0;
        this._strokeShadowOffsetY = 0;
        this._needUpdateTexture = false;

        this._lineWidths = [];
        this._renderCmd._setColorsString();
        this._textureLoaded = true;

        if (fontName && fontName instanceof FontDefinition) {
            this.initWithStringAndTextDefinition(text, fontName);
        } else {
            LabelTTF.prototype.initWithString.call(this, text, fontName, fontSize, dimensions, hAlignment, vAlignment);
        }
    },

    init: function () {
        return this.initWithString(" ", this._fontName, this._fontSize);
    },

    description: function () {
        return "<LabelTTF | FontName =" + this._fontName + " FontSize = " + this._fontSize.toFixed(1) + ">";
    },

    getLineHeight: function () {
        return !this._lineHeight || this._lineHeight.charAt ?
            this._renderCmd._getFontClientHeight() :
            this._lineHeight || this._renderCmd._getFontClientHeight();
    },

    setLineHeight: function (lineHeight: any) {
        this._lineHeight = lineHeight;
    },

    /**
     * Returns the text of the label
     * @returns {String}
     */
    getString: function () {
        return this._string;
    },

    /**
     * Returns Horizontal Alignment of LabelTTF
     * @returns {TEXT_ALIGNMENT_LEFT|TEXT_ALIGNMENT_CENTER|TEXT_ALIGNMENT_RIGHT}
     */
    getHorizontalAlignment: function () {
        return this._hAlignment;
    },

    /**
     * Returns Vertical Alignment of LabelTTF
     * @returns {VERTICAL_TEXT_ALIGNMENT_TOP|VERTICAL_TEXT_ALIGNMENT_CENTER|VERTICAL_TEXT_ALIGNMENT_BOTTOM}
     */
    getVerticalAlignment: function () {
        return this._vAlignment;
    },

    /**
     * Returns the dimensions of LabelTTF, the dimension is the maximum size of the label, set it so that label will automatically change lines when necessary.
     * @see LabelTTF#setDimensions, LabelTTF#boundingWidth and LabelTTF#boundingHeight
     * @returns {Size}
     */
    getDimensions: function () {
        return size(this._dimensions);
    },

    /**
     * Returns font size of LabelTTF
     * @returns {Number}
     */
    getFontSize: function () {
        return this._fontSize;
    },

    /**
     * Returns font name of LabelTTF
     * @returns {String}
     */
    getFontName: function () {
        return this._fontName;
    },

    /**
     * Initializes the CCLabelTTF with a font name, alignment, dimension and font size, do not call it by yourself, you should pass the correct arguments in constructor to initialize the label.
     * @param text - * @param textDefinition - * @returns {Boolean}
     */
    initWithStringAndTextDefinition: function (text: any, textDefinition: any) {
        // prepare everything needed to render the label
        this._updateWithTextDefinition(textDefinition, false);
        // set the string
        this.string = text;
        return true;
    },

    /**
     * Sets the text definition used by this label
     * @param theDefinition - */
    setTextDefinition: function (theDefinition: any) {
        if (theDefinition)
            this._updateWithTextDefinition(theDefinition, true);
    },

    /**
     * Extract the text definition used by this label
     * @returns {FontDefinition}
     */
    getTextDefinition: function () {
        return this._prepareTextDefinition(false);
    },

    /**
     * Enable or disable shadow for the label
     * @param a - Color or The x axis offset of the shadow
     * @param b - Size or The y axis offset of the shadow
     * @param c - The blur size of the shadow or The opacity of the shadow (0 to 1)
     * @param d - Null or The blur size of the shadow
     * @example
     *   old:
     *     labelttf.enableShadow(shadowOffsetX, shadowOffsetY, shadowOpacity, shadowBlur);
     *   new:
     *     labelttf.enableShadow(shadowColor, offset, blurRadius);
     */
    enableShadow: function (a: any, b: any, c: any, d: any) {
        if (a.r != null && a.g != null && a.b != null && a.a != null) {
            this._enableShadow(a, b, c);
        } else {
            this._enableShadowNoneColor(a, b, c, d);
        }
    },

    _enableShadowNoneColor: function (shadowOffsetX: any, shadowOffsetY: any, shadowOpacity: any, shadowBlur: any) {
        shadowOpacity = shadowOpacity || 0.5;
        if (false === this._shadowEnabled)
            this._shadowEnabled = true;

        var locShadowOffset = this._shadowOffset;
        if (locShadowOffset && (locShadowOffset.x !== shadowOffsetX) || (locShadowOffset._y !== shadowOffsetY)) {
            locShadowOffset.x = shadowOffsetX;
            locShadowOffset.y = shadowOffsetY;
        }

        if (this._shadowOpacity !== shadowOpacity) {
            this._shadowOpacity = shadowOpacity;
        }
        this._renderCmd._setColorsString();

        if (this._shadowBlur !== shadowBlur)
            this._shadowBlur = shadowBlur;
        this._setUpdateTextureDirty();
    },

    _enableShadow: function (shadowColor: any, offset: any, blurRadius: any) {
        if (!this._shadowColor) {
            this._shadowColor = color(255, 255, 255, 128);
        }
        this._shadowColor.r = shadowColor.r;
        this._shadowColor.g = shadowColor.g;
        this._shadowColor.b = shadowColor.b;

        var x: any, y: any, a: any, b: any;
        x = offset.width || offset.x || 0;
        y = offset.height || offset.y || 0;
        a = (shadowColor.a != null) ? (shadowColor.a / 255) : 0.5;
        b = blurRadius;

        this._enableShadowNoneColor(x, y, a, b);
    },

    _getShadowOffsetX: function () {
        return this._shadowOffset.x;
    },
    _setShadowOffsetX: function (x: any) {
        if (false === this._shadowEnabled)
            this._shadowEnabled = true;

        if (this._shadowOffset.x !== x) {
            this._shadowOffset.x = x;
            this._setUpdateTextureDirty();
        }
    },

    _getShadowOffsetY: function () {
        return this._shadowOffset._y;
    },
    _setShadowOffsetY: function (y: any) {
        if (false === this._shadowEnabled)
            this._shadowEnabled = true;

        if (this._shadowOffset._y !== y) {
            this._shadowOffset._y = y;
            this._setUpdateTextureDirty();
        }
    },

    _getShadowOffset: function () {
        return p(this._shadowOffset.x, this._shadowOffset.y);
    },
    _setShadowOffset: function (offset: any) {
        if (false === this._shadowEnabled)
            this._shadowEnabled = true;

        if (this._shadowOffset.x !== offset.x || this._shadowOffset.y !== offset.y) {
            this._shadowOffset.x = offset.x;
            this._shadowOffset.y = offset.y;
            this._setUpdateTextureDirty();
        }
    },

    _getShadowOpacity: function () {
        return this._shadowOpacity;
    },
    _setShadowOpacity: function (shadowOpacity: any) {
        if (false === this._shadowEnabled)
            this._shadowEnabled = true;

        if (this._shadowOpacity !== shadowOpacity) {
            this._shadowOpacity = shadowOpacity;
            this._renderCmd._setColorsString();
            this._setUpdateTextureDirty();
        }
    },

    _getShadowBlur: function () {
        return this._shadowBlur;
    },
    _setShadowBlur: function (shadowBlur: any) {
        if (false === this._shadowEnabled)
            this._shadowEnabled = true;

        if (this._shadowBlur !== shadowBlur) {
            this._shadowBlur = shadowBlur;
            this._setUpdateTextureDirty();
        }
    },

    /**
     * Disable shadow rendering
     */
    disableShadow: function () {
        if (this._shadowEnabled) {
            this._shadowEnabled = false;
            this._setUpdateTextureDirty();
        }
    },

    /**
     * Enable label stroke with stroke parameters
     * @param strokeColor - The color of stroke
     * @param strokeSize - The size of stroke
     */
    enableStroke: function (strokeColor: any, strokeSize: any) {
        if (this._strokeEnabled === false)
            this._strokeEnabled = true;

        var locStrokeColor = this._strokeColor;
        if ((locStrokeColor.r !== strokeColor.r) || (locStrokeColor.g !== strokeColor.g) || (locStrokeColor.b !== strokeColor.b)) {
            locStrokeColor.r = strokeColor.r;
            locStrokeColor.g = strokeColor.g;
            locStrokeColor.b = strokeColor.b;
            this._renderCmd._setColorsString();
        }

        if (this._strokeSize !== strokeSize)
            this._strokeSize = strokeSize || 0;
        this._setUpdateTextureDirty();
    },

    _getStrokeStyle: function () {
        return this._strokeColor;
    },
    _setStrokeStyle: function (strokeStyle: any) {
        if (this._strokeEnabled === false)
            this._strokeEnabled = true;

        var locStrokeColor = this._strokeColor;
        if ((locStrokeColor.r !== strokeStyle.r) || (locStrokeColor.g !== strokeStyle.g) || (locStrokeColor.b !== strokeStyle.b)) {
            locStrokeColor.r = strokeStyle.r;
            locStrokeColor.g = strokeStyle.g;
            locStrokeColor.b = strokeStyle.b;
            this._renderCmd._setColorsString();
            this._setUpdateTextureDirty();
        }
    },

    _getLineWidth: function () {
        return this._strokeSize;
    },
    _setLineWidth: function (lineWidth: any) {
        if (this._strokeEnabled === false)
            this._strokeEnabled = true;
        if (this._strokeSize !== lineWidth) {
            this._strokeSize = lineWidth || 0;
            this._setUpdateTextureDirty();
        }
    },

    /**
     * Disable label stroke
     */
    disableStroke: function () {
        if (this._strokeEnabled) {
            this._strokeEnabled = false;
            this._setUpdateTextureDirty();
        }
    },

    /**
     * Sets the text fill color
     * @function
     * @param fillColor - The fill color of the label
     */
    setFontFillColor: function (fillColor: any) {
        var locTextFillColor = this._textFillColor;
        if (locTextFillColor.r !== fillColor.r || locTextFillColor.g !== fillColor.g || locTextFillColor.b !== fillColor.b) {
            locTextFillColor.r = fillColor.r;
            locTextFillColor.g = fillColor.g;
            locTextFillColor.b = fillColor.b;
            this._renderCmd._setColorsString();
            this._needUpdateTexture = true;
        }
    },

    _getFillStyle: function () {
        return this._textFillColor;
    },

    //set the text definition for this label
    _updateWithTextDefinition: function (textDefinition: any, mustUpdateTexture: any) {
        if (textDefinition.fontDimensions) {
            this._dimensions.width = textDefinition.boundingWidth;
            this._dimensions.height = textDefinition.boundingHeight;
        } else {
            this._dimensions.width = 0;
            this._dimensions.height = 0;
        }

        this._hAlignment = textDefinition.textAlign;
        this._vAlignment = textDefinition.verticalAlign;

        this._fontName = textDefinition.fontName;
        this._fontSize = textDefinition.fontSize || 12;

        if (textDefinition.lineHeight)
            this._lineHeight = textDefinition.lineHeight;
        else
            this._lineHeight = this._fontSize;

        this._renderCmd._setFontStyle(textDefinition);


        // shadow
        if (textDefinition.shadowEnabled)
            this.enableShadow(textDefinition.shadowOffsetX,
                textDefinition.shadowOffsetY,
                textDefinition.shadowOpacity,
                textDefinition.shadowBlur);

        // stroke
        if (textDefinition.strokeEnabled)
            this.enableStroke(textDefinition.strokeStyle, textDefinition.lineWidth);

        // fill color
        this.setFontFillColor(textDefinition.fillStyle);

        if (mustUpdateTexture)
            this._renderCmd._updateTexture();
        var flags = Node._dirtyFlags;
        this._renderCmd.setDirtyFlag(flags.colorDirty | flags.opacityDirty | flags.textDirty);
    },

    _prepareTextDefinition: function (adjustForResolution: any) {
        var texDef = new FontDefinition();

        if (adjustForResolution) {
            texDef.fontSize = this._fontSize;
            texDef.boundingWidth = contentScaleFactor() * this._dimensions.width;
            texDef.boundingHeight = contentScaleFactor() * this._dimensions.height;
        } else {
            texDef.fontSize = this._fontSize;
            texDef.boundingWidth = this._dimensions.width;
            texDef.boundingHeight = this._dimensions.height;
        }

        texDef.fontName = this._fontName;
        texDef.textAlign = this._hAlignment;
        texDef.verticalAlign = this._vAlignment;

        // stroke
        if (this._strokeEnabled) {
            texDef.strokeEnabled = true;
            var locStrokeColor = this._strokeColor;
            texDef.strokeStyle = color(locStrokeColor.r, locStrokeColor.g, locStrokeColor.b);
            texDef.lineWidth = this._strokeSize;
        } else
            texDef.strokeEnabled = false;

        // shadow
        if (this._shadowEnabled) {
            texDef.shadowEnabled = true;
            texDef.shadowBlur = this._shadowBlur;
            texDef.shadowOpacity = this._shadowOpacity;

            texDef.shadowOffsetX = (adjustForResolution ? contentScaleFactor() : 1) * this._shadowOffset.x;
            texDef.shadowOffsetY = (adjustForResolution ? contentScaleFactor() : 1) * this._shadowOffset.y;
        } else
            texDef._shadowEnabled = false;

        // text tint
        var locTextFillColor = this._textFillColor;
        texDef.fillStyle = color(locTextFillColor.r, locTextFillColor.g, locTextFillColor.b);
        return texDef;
    },

    /*
     * BEGIN SCALE METHODS
     *
     * In order to make the value of scaleX and scaleY consistent across
     * screens, we provide patched versions that return the same values as if
     * the screen was not HiDPI.
     */

    /**
     * Returns the scale factor of the node.
     * @warning: Assertion will fail when _scaleX != _scaleY.
     * @function
     * @returns {Number} The scale factor
     */
    getScale: function () {
        if (this._scaleX !== this._scaleY)
            log(_LogInfos.Node_getScale);
        return this._scaleX * view.getDevicePixelRatio();
    },

    /**
     * Sets the scale factor of the node. 1.0 is the default scale factor. This function can modify the X and Y scale at the same time.
     * @function
     * @param scale - or scaleX value
     * @param {Number} [scaleY=]
     */
    setScale: function (scale: any, scaleY: any) {
        var ratio = view.getDevicePixelRatio();
        this._scaleX = scale / ratio;
        this._scaleY = ((scaleY || scaleY === 0) ? scaleY : scale) / ratio;
        this._renderCmd.setDirtyFlag(Node._dirtyFlags.transformDirty);
    },

    /**
     * Returns the scale factor on X axis of this node
     * @function
     * @returns {Number} The scale factor on X axis.
     */
    getScaleX: function () {
        return this._scaleX * view.getDevicePixelRatio();
    },

    /**
     * <p>
     *     Changes the scale factor on X axis of this node                                   <br/>
     *     The default value is 1.0 if you haven't changed it before
     * </p>
     * @function
     * @param newScaleX - The scale factor on X axis.
     */
    setScaleX: function (newScaleX: any) {
        this._scaleX = newScaleX / view.getDevicePixelRatio();
        this._renderCmd.setDirtyFlag(Node._dirtyFlags.transformDirty);
    },

    /**
     * Returns the scale factor on Y axis of this node
     * @function
     * @returns {Number} The scale factor on Y axis.
     */
    getScaleY: function () {
        return this._scaleY * view.getDevicePixelRatio();
    },

    /**
     * <p>
     *     Changes the scale factor on Y axis of this node                                            <br/>
     *     The Default value is 1.0 if you haven't changed it before.
     * </p>
     * @function
     * @param newScaleY - The scale factor on Y axis.
     */
    setScaleY: function (newScaleY: any) {
        this._scaleY = newScaleY / view.getDevicePixelRatio();
        this._renderCmd.setDirtyFlag(Node._dirtyFlags.transformDirty);
    },

    /*
     * END SCALE METHODS
     */

    /**
     * Changes the text content of the label
     * @warning Changing the string is as expensive as creating a new LabelTTF. To obtain better performance use LabelAtlas
     * @param text - Text content for the label
     */
    setString: function (text: any) {
        text = String(text);
        if (this._originalText !== text) {
            this._originalText = text + "";

            this._updateString();

            // Force update
            this._setUpdateTextureDirty();
            this._renderCmd.setDirtyFlag(Node._dirtyFlags.transformDirty);
        }
    },
    _updateString: function () {
        if ((!this._string || this._string === "") && this._string !== this._originalText)
            renderer.childrenOrderDirty = true;
        this._string = this._originalText;
    },

    /**
     * Sets Horizontal Alignment of LabelTTF
     * @param alignment - Horizontal Alignment
     */
    setHorizontalAlignment: function (alignment: any) {
        if (alignment !== this._hAlignment) {
            this._hAlignment = alignment;
            // Force update
            this._setUpdateTextureDirty();
        }
    },

    /**
     * Sets Vertical Alignment of LabelTTF
     * @param verticalAlignment - */
    setVerticalAlignment: function (verticalAlignment: any) {
        if (verticalAlignment !== this._vAlignment) {
            this._vAlignment = verticalAlignment;

            // Force update
            this._setUpdateTextureDirty();
        }
    },

    /**
     * Set Dimensions of LabelTTF, the dimension is the maximum size of the label, set it so that label will automatically change lines when necessary.
     * @param dim - dimensions or width of dimensions
     * @param {Number} [height] height of dimensions
     */
    setDimensions: function (dim: any, height: any) {
        var width: any;
        if (height === undefined) {
            width = dim.width;
            height = dim.height;
        } else
            width = dim;

        if (width !== this._dimensions.width || height !== this._dimensions.height) {
            this._dimensions.width = width;
            this._dimensions.height = height;
            this._updateString();
            // Force update
            this._setUpdateTextureDirty();
        }
    },

    _getBoundingWidth: function () {
        return this._dimensions.width;
    },
    _setBoundingWidth: function (width: any) {
        if (width !== this._dimensions.width) {
            this._dimensions.width = width;
            this._updateString();
            // Force update
            this._setUpdateTextureDirty();
        }
    },

    _getBoundingHeight: function () {
        return this._dimensions.height;
    },
    _setBoundingHeight: function (height: any) {
        if (height !== this._dimensions.height) {
            this._dimensions.height = height;
            this._updateString();
            // Force update
            this._setUpdateTextureDirty();
        }
    },

    /**
     * Sets font size of LabelTTF
     * @param fontSize - */
    setFontSize: function (fontSize: any) {
        if (this._fontSize !== fontSize) {
            this._fontSize = fontSize;
            this._renderCmd._setFontStyle(this._fontName, this._fontSize, this._fontStyle, this._fontWeight);
            // Force update
            this._setUpdateTextureDirty();
        }
    },

    /**
     * Sets font name of LabelTTF
     * @param fontName - */
    setFontName: function (fontName: any) {
        if (this._fontName && this._fontName !== fontName) {
            this._fontName = fontName;
            this._renderCmd._setFontStyle(this._fontName, this._fontSize, this._fontStyle, this._fontWeight);
            // Force update
            this._setUpdateTextureDirty();
        }
    },

    _getFont: function () {
        return this._renderCmd._getFontStyle();
    },
    _setFont: function (fontStyle: any) {
        var res = LabelTTF._fontStyleRE.exec(fontStyle);
        if (res) {
            this._fontSize = parseInt(res[1]);
            this._fontName = res[2];
            this._renderCmd._setFontStyle(this._fontName, this._fontSize, this._fontStyle, this._fontWeight);

            // Force update
            this._setUpdateTextureDirty();
        }
    },

    /**
     * Returns the actual content size of the label, the content size is the real size that the label occupied while dimension is the outer bounding box of the label.
     * @returns {Size} The content size
     */
    getContentSize: function () {
        if (this._needUpdateTexture)
            this._renderCmd._updateTTF();
        var ratio = view.getDevicePixelRatio();
        return size( this._contentSize.width / ratio, this._contentSize.height / ratio );
    },

    _getWidth: function () {
        if (this._needUpdateTexture)
            this._renderCmd._updateTTF();
        return this._contentSize.width / view.getDevicePixelRatio();
    },
    _getHeight: function () {
        if (this._needUpdateTexture)
            this._renderCmd._updateTTF();
        return this._contentSize.height / view.getDevicePixelRatio();
    },

    setTextureRect: function (rect: any, rotated: any, untrimmedSize: any) {
        var _t = this;
        _t._rectRotated = rotated || false;
        _t.setContentSize(untrimmedSize || rect);

        var locRect = _t._rect;
        locRect.x = rect.x;
        locRect.y = rect.y;
        locRect.width = rect.width;
        locRect.height = rect.height;
        _t._renderCmd._setTextureCoords(rect, false);

        var relativeOffsetX = _t._unflippedOffsetPositionFromCenter.x, relativeOffsetY = _t._unflippedOffsetPositionFromCenter.y;
        if (_t._flippedX)
            relativeOffsetX = -relativeOffsetX;
        if (_t._flippedY)
            relativeOffsetY = -relativeOffsetY;
        _t._offsetPosition.x = relativeOffsetX + (rect.width - locRect.width) / 2;
        _t._offsetPosition.y = relativeOffsetY + (rect.height - locRect.height) / 2;
    },

    /**
     * set Target to draw on
     * @param boolean onCanvas
     */
    setDrawMode: function (onCacheMode: any) {
        this._onCacheCanvasMode = onCacheMode;
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_WEBGL)
            return new LabelTTF.WebGLRenderCmd(this);
        else if (this._onCacheCanvasMode)
            return new LabelTTF.CacheCanvasRenderCmd(this);
        else
            return new LabelTTF.CanvasRenderCmd(this);
    },

    //For web only
    _setFontStyle: function (fontStyle: any) {
        if (this._fontStyle !== fontStyle) {
            this._fontStyle = fontStyle;
            this._renderCmd._setFontStyle(this._fontName, this._fontSize, this._fontStyle, this._fontWeight);
            this._setUpdateTextureDirty();
        }
    },

    _getFontStyle: function () {
        return this._fontStyle;
    },

    _setFontWeight: function (fontWeight: any) {
        if (this._fontWeight !== fontWeight) {
            this._fontWeight = fontWeight;
            this._renderCmd._setFontStyle(this._fontName, this._fontSize, this._fontStyle, this._fontWeight);
            this._setUpdateTextureDirty();
        }
    },

    _getFontWeight: function () {
        return this._fontWeight;
    }
});

setClass('LabelTTF', LabelTTF)

assert(isFunction(_tmp.PrototypeLabelTTF), _LogInfos.MissingFile, "LabelTTFPropertyDefine.js");
_tmp.PrototypeLabelTTF!();
delete _tmp.PrototypeLabelTTF;

// Only support style in this format: "18px Verdana" or "18px 'Helvetica Neue'"
LabelTTF._fontStyleRE = /^(\d+)px\s+['"]?([\w\s\d]+)['"]?$/;

/**
 * creates a LabelTTF from a font name, alignment, dimension and font size
 * @deprecated since v3.0, please use the new construction instead
 * @see LabelTTF
 * @static
 * @param text - * @param {String|FontDefinition} [fontName="Arial"]
 * @param {Number} [fontSize=16]
 * @param {Size} [dimensions=size(0,0)]
 * @param {Number} [hAlignment=TEXT_ALIGNMENT_LEFT]
 * @param {Number} [vAlignment=VERTICAL_TEXT_ALIGNMENT_TOP]
 * @returns {LabelTTF|Null}
 */
LabelTTF.create = function (text: any, fontName: any, fontSize: any, dimensions: any, hAlignment: any, vAlignment: any) {
    return new LabelTTF(text, fontName, fontSize, dimensions, hAlignment, vAlignment);
};

/**
 * @deprecated since v3.0, please use the new construction instead
 * @function
 * @static
 */
LabelTTF.createWithFontDefinition = LabelTTF.create;

LabelTTF.__labelHeightDiv = document.createElement("div");
LabelTTF.__labelHeightDiv.style.fontFamily = "Arial";
LabelTTF.__labelHeightDiv.style.position = "absolute";
LabelTTF.__labelHeightDiv.style.left = "-100px";
LabelTTF.__labelHeightDiv.style.top = "-100px";
LabelTTF.__labelHeightDiv.style.lineHeight = "normal";

document.body ?
    document.body.appendChild(LabelTTF.__labelHeightDiv) :
    window.addEventListener('load', function () {
        this.removeEventListener('load', arguments.callee as any, false);
        document.body.appendChild(LabelTTF.__labelHeightDiv);
    }, false);

/**
 * Returns the height of text with an specified font family and font size, in
 * device independent pixels.
 *
 * @param fontName - * @param fontSize - * @returns {number}
 * @private
 */
LabelTTF.__getFontHeightByDiv = function (fontName: any, fontSize: any) {
    var clientHeight: any, labelDiv = LabelTTF.__labelHeightDiv;
    if(fontName instanceof FontDefinition){
        /** @type FontDefinition */
        var fontDef = fontName;
        clientHeight = LabelTTF.__fontHeightCache[fontDef._getCanvasFontStr()];
        if (clientHeight > 0) return clientHeight;
        labelDiv.innerHTML = "ajghl~!";
        labelDiv.style.fontFamily = fontDef.fontName;
        labelDiv.style.fontSize = fontDef.fontSize + "px";
        labelDiv.style.fontStyle = fontDef.fontStyle;
        labelDiv.style.fontWeight = fontDef.fontWeight;

        clientHeight = labelDiv.clientHeight;
        LabelTTF.__fontHeightCache[fontDef._getCanvasFontStr()] = clientHeight;
        labelDiv.innerHTML = "";
    }
    else {
        //Default
        clientHeight = LabelTTF.__fontHeightCache[fontName + "." + fontSize];
        if (clientHeight > 0) return clientHeight;
        labelDiv.innerHTML = "ajghl~!";
        labelDiv.style.fontFamily = fontName;
        labelDiv.style.fontSize = fontSize + "px";
        clientHeight = labelDiv.clientHeight;
        LabelTTF.__fontHeightCache[fontName + "." + fontSize] = clientHeight;
        labelDiv.innerHTML = "";
    }
    return clientHeight;

};

LabelTTF.__fontHeightCache = {};
